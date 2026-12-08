"""Serve the Wuhan reception page, conversation and local Mandarin recognition."""

import argparse
from functools import partial
from http.client import HTTPException
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
from secrets import token_urlsafe
import shutil
import subprocess
from tempfile import TemporaryDirectory
from threading import Lock
from time import monotonic
from urllib.parse import urlsplit

from chat_service import GuideKnowledge, MAX_REPLY, ReceptionChat, validate_turn


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
MODEL = Path("models") / "mandarin"
MODEL_FILES = ("encoder.int8.onnx", "decoder.onnx", "joiner.int8.onnx", "tokens.txt", "hotwords.txt")
SAMPLE_RATE = 16000
MAX_AUDIO_BYTES = 10 * 1024 * 1024
RECOGNITION_PATH = "/api/voice/asr"
HEALTH_PATH = "/api/voice/health"
CHAT_PATH = "/api/chat"
CHAT_HEALTH_PATH = "/api/chat/health"
CHAT_VOICE_PATH = "/api/chat/voice"
CHAT_AUDIO_PATH = re.compile(rf"{CHAT_VOICE_PATH}/([A-Za-z0-9_-]{{24}})\.wav")
SPEECH_LIFETIME = 300


class TemporarySpeech:
    def __init__(self):
        self.clips = {}
        self.lock = Lock()

    def put(self, audio):
        clip_id = token_urlsafe(18)
        now = monotonic()
        with self.lock:
            self.clips = {key: clip for key, clip in self.clips.items() if clip[0] > now}
            if len(self.clips) >= 12:
                del self.clips[next(iter(self.clips))]
            self.clips[clip_id] = (now + SPEECH_LIFETIME, audio)
        return clip_id

    def get(self, clip_id):
        with self.lock:
            clip = self.clips.get(clip_id)
            if clip and clip[0] > monotonic():
                return clip[1]
            self.clips.pop(clip_id, None)
        return None


class MandarinRecognizer:
    def __init__(self, ffmpeg):
        import numpy as np
        import sherpa_onnx

        self.ffmpeg = ffmpeg
        self.np = np
        self.recognizer = sherpa_onnx.OnlineRecognizer.from_transducer(
            encoder=str(MODEL / "encoder.int8.onnx"),
            decoder=str(MODEL / "decoder.onnx"),
            joiner=str(MODEL / "joiner.int8.onnx"),
            tokens=str(MODEL / "tokens.txt"),
            hotwords_file=str(MODEL / "hotwords.txt"),
            modeling_unit="cjkchar",
            decoding_method="modified_beam_search",
            hotwords_score=3.3,
            max_active_paths=12,
            sample_rate=SAMPLE_RATE,
            num_threads=2,
            enable_endpoint_detection=False,
        )
        self.lock = Lock()

    def transcribe(self, audio):
        with TemporaryDirectory(prefix="xiaowu-voice-") as folder:
            recording = Path(folder) / "recording"
            recording.write_bytes(audio)
            decoded = subprocess.run([
                self.ffmpeg, "-nostdin", "-hide_banner", "-loglevel", "error",
                "-protocol_whitelist", "file,pipe", "-i", str(recording), "-vn", "-t", "42", "-ac", "1",
                "-ar", str(SAMPLE_RATE), "-f", "s16le", "pipe:1",
            ], capture_output=True, check=True, timeout=13)
        samples = self.np.frombuffer(decoded.stdout, dtype="<i2").astype(self.np.float32) / 32768
        if samples.size < SAMPLE_RATE // 5 or self.np.max(self.np.abs(samples)) < 0.003:
            return ""
        samples = self.np.pad(samples, (SAMPLE_RATE // 5, SAMPLE_RATE))
        with self.lock:
            stream = self.recognizer.create_stream()
            stream.accept_waveform(SAMPLE_RATE, samples)
            stream.input_finished()
            while self.recognizer.is_ready(stream):
                self.recognizer.decode_stream(stream)
            return self.recognizer.get_result(stream).strip()


class GuideHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, recognizer, chat, speech, **kwargs):
        self.recognizer = recognizer
        self.chat = chat
        self.speech = speech
        super().__init__(*args, **kwargs)

    def json_response(self, status, data):
        payload = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == HEALTH_PATH:
            self.json_response(200, {"recognition": "local-mandarin" if self.recognizer else None})
        elif path == CHAT_HEALTH_PATH:
            self.json_response(200, {"chat": bool(self.chat.base_url), "voice": bool(self.chat.tts_url)})
        elif match := CHAT_AUDIO_PATH.fullmatch(path):
            self.play_speech(match[1])
        else:
            super().do_GET()

    def do_HEAD(self):
        if match := CHAT_AUDIO_PATH.fullmatch(urlsplit(self.path).path):
            self.play_speech(match[1])
        else:
            super().do_HEAD()

    def do_POST(self):
        path = urlsplit(self.path).path
        origin = self.headers.get("Origin")
        if origin and urlsplit(origin).netloc != self.headers.get("Host"):
            self.json_response(403, {"error": "origin"})
            return
        try:
            if path == CHAT_PATH:
                self.reply_to_chat()
            elif path == CHAT_VOICE_PATH:
                self.read_reply_aloud()
            elif path == RECOGNITION_PATH:
                self.recognize_voice()
            else:
                self.json_response(404, {"error": "not-found"})
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    def body_length(self):
        try:
            return int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return 0

    def json_body(self):
        length = self.body_length()
        if self.headers.get_content_type() != 'application/json' or not 0 < length <= 36000:
            raise ValueError('body format or size')
        return json.loads(self.rfile.read(length))

    def emit(self, event):
        self.wfile.write((json.dumps(event, ensure_ascii=False) + '\n').encode('utf-8'))
        self.wfile.flush()

    def reply_to_chat(self):
        if not self.chat.base_url:
            self.json_response(503, {'error': 'chat-unavailable'})
            return
        try:
            question, locale, history = validate_turn(self.json_body())
        except ValueError:
            self.json_response(400, {'error': 'invalid-question'})
            return
        try:
            upstream, notes, weather = self.chat.start_reply(question, locale, history)
        except (OSError, ValueError, HTTPException):
            self.json_response(503, {'error': 'chat-unavailable'})
            return
        self.send_response(200)
        self.send_header('Content-Type', 'application/x-ndjson; charset=utf-8')
        self.send_header('Cache-Control', 'no-store, no-transform')
        self.send_header('X-Accel-Buffering', 'no')
        self.send_header('Connection', 'close')
        self.end_headers()
        self.close_connection = True
        pieces = []
        size = 0
        try:
            with upstream:
                for raw in upstream:
                    if not raw.startswith(b'data:'):
                        continue
                    data = raw[5:].strip()
                    if data == b'[DONE]':
                        break
                    result = json.loads(data)
                    choices = result.get('choices') or []
                    delta = choices[0].get('delta', {}).get('content') if choices else None
                    if not isinstance(delta, str) or not delta:
                        continue
                    chunk = delta[:MAX_REPLY - size]
                    self.emit({'type': 'delta', 'text': chunk})
                    size += len(chunk)
                    pieces.append(chunk)
                    if size >= MAX_REPLY:
                        break
            answer = ''.join(pieces).strip()
            if answer:
                self.emit({'type': 'done', **self.chat.links(answer, question, notes, weather)})
            else:
                self.emit({'type': 'error', 'error': 'empty-answer'})
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            self.close_connection = True
        except (OSError, ValueError, HTTPException):
            self.emit({'type': 'error', 'error': 'interrupted-answer'})

    def read_reply_aloud(self):
        if not self.chat.tts_url:
            self.json_response(503, {'error': 'dialogue-voice-unavailable'})
            return
        try:
            payload = self.json_body()
            text = payload.get('text') if isinstance(payload, dict) else None
            if not isinstance(text, str) or not 0 < len(text.strip()) <= 620:
                raise ValueError('text length')
        except ValueError:
            self.json_response(400, {'error': 'invalid-speech-text'})
            return
        try:
            wave = self.chat.speak(text.strip())
        except (OSError, ValueError, HTTPException):
            self.json_response(503, {'error': 'speech-unavailable'})
            return
        if self.headers.get('Accept') == 'application/json':
            self.json_response(200, {'id': self.speech.put(wave)})
        else:
            self.send_wave(wave)

    def play_speech(self, clip_id):
        wave = self.speech.get(clip_id)
        if wave is None:
            self.send_error(404)
            return
        try:
            self.send_wave(wave, self.headers.get('Range'))
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    def send_wave(self, wave, requested_range=None):
        size = len(wave)
        start, end = 0, size - 1
        if requested_range:
            interval = re.fullmatch(r'bytes=(\d{0,10})-(\d{0,10})', requested_range)
            if interval and interval[1]:
                start = int(interval[1])
                end = min(end, int(interval[2])) if interval[2] else end
            elif interval and interval[2]:
                start = max(0, size - int(interval[2]))
            else:
                start = size
            if start > end:
                self.send_response(416)
                self.send_header('Content-Range', f'bytes */{size}')
                self.send_header('Content-Length', '0')
                self.end_headers()
                return
        self.send_response(206 if requested_range else 200)
        if requested_range:
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Type', 'audio/wav')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(end - start + 1))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(memoryview(wave)[start:end + 1])

    def recognize_voice(self):
        if not self.recognizer:
            self.json_response(503, {"error": "recognition-unavailable"})
            return
        media_type = self.headers.get_content_type()
        if not (media_type.startswith("audio/") or media_type in ("video/webm", "video/mp4", "application/octet-stream")):
            self.json_response(415, {"error": "audio-format"})
            return
        size = self.body_length()
        if not 0 < size <= MAX_AUDIO_BYTES:
            self.json_response(413 if size > MAX_AUDIO_BYTES else 400, {"error": "audio-size"})
            return
        try:
            audio = self.rfile.read(size)
            text = self.recognizer.transcribe(audio)
        except subprocess.CalledProcessError:
            self.json_response(422, {"error": "unreadable-recording"})
        except subprocess.TimeoutExpired:
            self.json_response(504, {"error": "decode-timeout"})
        else:
            self.json_response(200, {"text": text})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8128, help="HTTP port on 127.0.0.1")
    parser.add_argument("--chat-base-url", default=os.environ.get('XIAOWU_CHAT_BASE_URL', ''),
                        help='OpenAI-compatible model base URL, including /v1')
    parser.add_argument("--chat-model", default=os.environ.get('XIAOWU_CHAT_MODEL', 'xiaowu-local'))
    parser.add_argument("--tts-url", default=os.environ.get('XIAOWU_TTS_URL', ''),
                        help='Optional local speech synthesis endpoint')
    args = parser.parse_args()
    ffmpeg = shutil.which("ffmpeg")
    if not (DIST / "index.html").is_file():
        parser.exit(1, "Build the guide before starting the preview.\n")
    # Relative model paths work with the native runtime in Unicode Windows folders.
    os.chdir(ROOT)
    recognizer = None
    if ffmpeg and all((MODEL / name).is_file() for name in MODEL_FILES):
        try:
            recognizer = MandarinRecognizer(ffmpeg)
        except (ImportError, RuntimeError, OSError):
            print('Local microphone recognition could not be started.', flush=True)
    knowledge = GuideKnowledge(ROOT / 'assets' / 'chat' / 'knowledge.json', ROOT / 'assets' / 'visit-details.json')
    chat = ReceptionChat(knowledge, args.chat_base_url, args.chat_model, os.environ.get('XIAOWU_CHAT_KEY', ''), args.tts_url)
    handler = partial(GuideHandler, directory=str(DIST), recognizer=recognizer, chat=chat, speech=TemporarySpeech())
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Xiaowu reception: http://127.0.0.1:{args.port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
