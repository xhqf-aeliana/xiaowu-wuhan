'use strict';

const scenicLandmarkIcons = {
  'm-yct': [
    '<path fill="#a54632" d="M15 40h18l-1-9h-2l-1-8h-2l-1-9h-4l-1 9h-2l-1 8h-2z"/>',
    '<path fill="#f3bb51" stroke="#984a29" stroke-width="1.15" stroke-linejoin="round" d="M17 13q4-2 7-8 3 6 7 8l-3 1H20zM14 19q4-1 6-4h8q2 3 6 4l-2 2H16zM11 26q5-1 8-5h10q3 4 8 5l-3 2H14zM8 33q6-1 10-6h12q4 5 10 6l-3 2H11zM4 41q7-2 12-7h16q5 5 12 7l-4 2H8z"/>',
    '<path stroke="#73352b" stroke-width="1.4" stroke-linecap="round" d="M24 5V3M13 45h22"/>'
  ].join(''),
  'm-jianghanguan': [
    '<path fill="#ddbb92" stroke="#806448" stroke-width="1.2" stroke-linejoin="round" d="M4 28h13V15h14v13h13v15H4z"/>',
    '<path fill="#647d76" stroke="#4f6258" stroke-width="1.2" d="M18 15q1-7 6-8 5 1 6 8z"/>',
    '<path stroke="#806448" stroke-width="1.4" stroke-linecap="round" d="M24 4v3m-10 8h20M4 28h40M4 42h40"/>',
    '<circle cx="24" cy="21" r="4.3" fill="#fff6dc" stroke="#765437" stroke-width="1.2"/>',
    '<path fill="none" stroke="#765437" stroke-width="1.4" stroke-linecap="round" d="M24 18.7V21l1.8 1m-15 10v9m5-9v9m7-9v9m7-9v9m5-9v9m5-9v9"/>'
  ].join(''),
  'm-qingchuan': [
    '<path fill="#a8583c" d="M14 19h20v16H14z"/>',
    '<path fill="#416d63" stroke="#264d47" stroke-width="1.2" stroke-linejoin="round" d="M7 20q9-3 13-12h8q4 9 13 12l-3 2H10zM3 32q10-3 15-9h12q5 6 15 9l-3 2H6z"/>',
    '<path fill="#e7cb9e" stroke="#916e4a" stroke-width="1.2" d="M10 39h28v5H10z"/>',
    '<path fill="none" stroke="#9a4834" stroke-width="2" d="M14 33v6m7-6v6m6-6v6m7-6v6"/>'
  ].join(''),
  'm-bridge': [
    '<path fill="#d6c3a1" stroke="#827665" stroke-width="1.2" d="M8 35h6v8H8zm26 0h6v8h-6zM5 16h9v13H5zm29 0h9v13h-9z"/>',
    '<path fill="#88745e" d="M3 16 9.5 10 16 16zm29 0 6.5-6 6.5 6z"/>',
    '<path fill="none" stroke="#424f54" stroke-width="2.2" stroke-linejoin="round" d="M3 24h42v12H3zM5 35l8-10 8 10 8-10 8 10 6-10"/>',
    '<path fill="none" stroke="#569d9c" stroke-width="1.8" stroke-linecap="round" d="M4 44q5-2 10 0t10 0t10 0t10 0"/>'
  ].join(''),
  'm-hanyangzao': [
    '<path fill="#ac654a" stroke="#764531" stroke-width="1.2" d="M32 33l2-24h5l2 24z"/>',
    '<path fill="#bc7053" stroke="#764531" stroke-width="1.1" d="M5 26l11-9v9l11-9v9h15v15H5z"/>',
    '<path fill="#ebc887" stroke="#764531" stroke-width="1" d="M10 30h5v6h-5zm11 0h5v6h-5zm11 0h6v11h-6z"/>',
    '<path fill="none" stroke="#764531" stroke-width="1.35" stroke-linecap="round" d="M3 41h42M33 9h7m-6 5h6"/>'
  ].join(''),
  'm-hbmuseum': [
    '<path fill="#dac6a4" stroke="#8c7960" stroke-width="1.2" d="M5 26h38v13H5zM2 39h44v4H2z"/>',
    '<path fill="#536a70" stroke="#324b56" stroke-width="1.2" stroke-linejoin="round" d="M2 26l7-8h8l5-9h4l5 9h8l7 8z"/>',
    '<path fill="#759093" stroke="#324b56" stroke-width="1.2" stroke-linejoin="round" d="M13 25l6-9h10l6 9z"/>',
    '<path fill="none" stroke="#735d45" stroke-width="2" d="M9 29v9m6-9v9m6-9v9m6-9v9m6-9v9m6-9v9"/>'
  ].join(''),
  'm-eastlake': [
    '<path fill="#83bfab" stroke="#488d7e" stroke-width="1.2" d="M3 33q0-8 13-10 12-2 18 1 11 3 11 9 0 9-21 11Q3 44 3 33Z"/>',
    '<path fill="#8f714d" d="M27 18h2v12h-2zm9 0h2v12h-2z"/>',
    '<path fill="#4a7972" stroke="#37655a" stroke-width="1.2" stroke-linejoin="round" d="M22 19q6-2 10-10 4 8 10 10z"/>',
    '<path stroke="#785c3f" stroke-width="2" stroke-linecap="round" d="M12 28V13"/>',
    '<path fill="#769758" d="M3 16q0-5 5-6 1-6 6-5 4 1 4 5 5 1 5 6 0 6-10 6Q3 22 3 16Z"/>',
    '<path fill="none" stroke="#e4f2df" stroke-width="1.6" stroke-linecap="round" d="M9 33q4-2 8 0t8 0m-9 5q4-2 8 0t8 0"/>'
  ].join(''),
  'm-scimuseum': [
    '<path fill="#9daab5" stroke="#617784" stroke-width="1.3" stroke-linejoin="round" d="M4 20 22 10l18 7-4 18-21 8-7-6z"/>',
    '<path fill="#d4e2e5" stroke="#617784" stroke-width="1.2" stroke-linejoin="round" d="m4 20 20 7 16-10-18-7z"/>',
    '<path fill="none" stroke="#587587" stroke-width="1.4" d="m11 26 11 4m-10 1 9 3m-8 2 7 2"/>',
    '<circle cx="36" cy="34" r="9.5" fill="#7baab9" stroke="#456f85" stroke-width="1.4"/>',
    '<path fill="none" stroke="#d8eef0" stroke-width="1.15" d="M27 34h18m-9-9a14 14 0 0 0 0 18m0-18a14 14 0 0 1 0 18"/>'
  ].join(''),
  'm-skyrail': [
    '<path fill="#9ba8aa" stroke="#5a777e" stroke-width="1.3" d="M3 10h42v6H3zM6 16h3v24H6zm32 0h3v24h-3z"/>',
    '<path fill="none" stroke="#396f93" stroke-width="2.4" d="M16 15v9m15-9v9"/>',
    '<path fill="#e9f4f4" stroke="#2d6086" stroke-width="1.4" d="M12 23h20q4 0 6 5l1 3q0 4-4 4H12q-3 0-3-3v-6q0-3 3-3z"/>',
    '<path fill="#3b7caa" d="M12 26h5v4h-5zm7 0h5v4h-5zm7 0h6q2 0 3 4h-9zM10 32h28v2H10z"/>'
  ].join(''),
  'm-zhiminli': [
    '<path fill="#b5654c" stroke="#743e31" stroke-width="1.3" stroke-linejoin="round" d="M5 23 13 14l8 9v18H5zm22 0 8-9 8 9v18H27z"/>',
    '<path fill="#854c3c" stroke="#673c30" stroke-width="1.1" d="M18 30h12v11H18z"/>',
    '<path fill="#f8deb0" d="M8 26h4v5H8zm6 0h4v5h-4zm-6 8h4v4H8zm6 0h4v4h-4zm16-8h4v5h-4zm6 0h4v5h-4zm-6 8h4v4h-4zm6 0h4v4h-4z"/>',
    '<path fill="#453c35" d="M21 42v-6a3 3 0 0 1 6 0v6z"/>'
  ].join(''),
  'm-guanggu-spu': [
    '<path fill="#85abb3" stroke="#526f7a" stroke-width="1.2" stroke-linejoin="round" d="M6 18h15v24H6zm12-7 16 3v28H18zm14 11h10v20H32z"/>',
    '<path fill="#d8e9e3" d="M9 22h4v4H9zm0 7h4v4H9zm13-13h9v3h-9zm0 6h9v3h-9zm0 6h9v3h-9zm10 0h7v3h-7zm0 6h7v3h-7z"/>',
    '<path fill="#d5a659" stroke="#88653e" stroke-width="1.1" d="m7 40 14-6 10 6v3H7z"/>'
  ].join(''),
  'm-hubuxiang': [
    '<path fill="#c47950" stroke="#77492e" stroke-width="1.3" d="M8 20h32v6H8zM11 25h4v15h-4zm22 0h4v15h-4z"/>',
    '<path fill="#766854" stroke="#554938" stroke-width="1.25" stroke-linejoin="round" d="M3 21q8-2 14-12h14q6 10 14 12z"/>',
    '<path fill="#f3d09a" d="M17 23h14v3H17z"/>',
    '<circle cx="18" cy="32" r="2.2" fill="#c95738"/><circle cx="30" cy="32" r="2.2" fill="#c95738"/>'
  ].join(''),
  'm-liangdao': [
    '<path fill="#d8ac6b" stroke="#915e3b" stroke-width="1.25" d="M7 25h34v15H7z"/>',
    '<path fill="#bd6040" stroke="#85432e" stroke-width="1.2" stroke-linejoin="round" d="M4 24l5-10h30l5 10z"/>',
    '<path fill="#fff0d1" d="m12 15-4 8h5l3-8zm10 0-2 8h6l-1-8zm10 0 2 8h6l-4-8z"/>',
    '<path fill="#f8e1aa" stroke="#825836" stroke-width="1.2" d="M18 30h13l-2 6h-9z"/>',
    '<path fill="none" stroke="#7a5536" stroke-width="1.2" stroke-linecap="round" d="M23 26l1-4m3 4 1-4"/>'
  ].join(''),
  'm-lihuangpi': [
    '<path fill="#bc765e" stroke="#774d42" stroke-width="1.2" d="M5 23h12v-5h13v5h13v19H5z"/>',
    '<path fill="#d29272" stroke="#774d42" stroke-width="1.2" d="M17 19V14l3-3h8l2 3v28H17z"/>',
    '<path fill="#72938b" stroke="#55766b" stroke-width="1.2" d="M16 14q2-9 8-9t8 9z"/>',
    '<path fill="#f8ddac" d="M8 26h5v5H8zm0 8h5v5H8zm13-9h5v6h-5zm0 9h5v8h-5zm13-8h5v5h-5zm0 8h5v5h-5z"/>'
  ].join(''),
  'm-pinghe': [
    '<path fill="#ad6550" stroke="#764536" stroke-width="1.25" d="M4 18h40v24H4zM7 12h34v6H7z"/>',
    '<path fill="#e4b686" d="M4 27h40v2H4zm0 10h40v2H4z"/>',
    '<path fill="#567d7a" stroke="#f2d6af" stroke-width=".95" d="M8 20h5v6H8zm8 0h5v6h-5zm8 0h5v6h-5zm8 0h7v6h-7zM8 30h5v6H8zm8 0h5v6h-5zm8 0h5v6h-5zm8 0h7v6h-7z"/>'
  ].join(''),
  'm-jianghanlu': [
    '<path fill="#d6b990" stroke="#816a57" stroke-width="1.2" d="M4 24l12-7 7 5h9l11 3v17H4z"/>',
    '<path fill="#c9a889" stroke="#816a57" stroke-width="1.1" d="M19 17h10v25H19z"/>',
    '<path fill="#426864" stroke="#324f48" stroke-width="1.1" d="M17 18l7-10 7 10z"/>',
    '<path fill="#638885" d="M7 28h4v5H7zm7-1h3v6h-3zm8-3h4v5h-4zm1 10h3v8h-3zm10-7h4v7h-4zm6 1h2v5h-2z"/>',
    '<path stroke="#bb864c" stroke-width="1.55" d="M2 44h44"/>'
  ].join(''),
  'm-xiananfang': [
    '<path fill="#8b8e80" stroke="#555e54" stroke-width="1.2" d="M6 21h36v21H6zM9 17l5-7h20l5 7z"/>',
    '<path fill="#c9a877" d="M7 18h34v4H7zm3 5h28v3H10z"/>',
    '<path fill="#4d4e44" stroke="#e5c69a" stroke-width="1.3" d="M16 42V32a8 8 0 0 1 16 0v10z"/>',
    '<path stroke="#e4d7bc" stroke-width="1.2" d="M7 30h6m22 0h6M7 36h6m22 0h6"/>'
  ].join(''),
  'm-tanhualin': [
    '<path fill="#b8795b" stroke="#80543e" stroke-width="1.2" d="M4 25l7-7 7 7v14H4zm16-8 7-9 9 9v22H20z"/>',
    '<path fill="#c4a177" stroke="#785640" stroke-width="1.2" d="M32 24l5-6 7 6v15H32z"/>',
    '<path fill="#f7ddb5" d="M7 28h4v6H7zm16-8h3v6h-3zm6 0h3v6h-3zm6 7h4v6h-4z"/>',
    '<path fill="none" stroke="#7f715e" stroke-width="1.7" d="M3 43h15l3-4h8l4-4h10"/>'
  ].join(''),
  'm-whmuseum': [
    '<path fill="#d2b995" stroke="#796954" stroke-width="1.25" d="M3 27h13v-5h16v5h13v15H3z"/>',
    '<path fill="#566d68" stroke="#3c534c" stroke-width="1.15" d="m2 28 6-7h9l5-7h4l5 7h9l6 7z"/>',
    '<path fill="#7e9791" d="M7 31h5v7H7zm7 0h5v7h-5zm7 0h6v11h-6zm8 0h5v7h-5zm7 0h5v7h-5z"/>'
  ].join(''),
  'm-gudesi': [
    '<path fill="#c7b398" stroke="#786b5b" stroke-width="1.2" d="M7 27h34v15H7zm5-4h24v4H12z"/>',
    '<path fill="#72938c" stroke="#496c62" stroke-width="1.15" d="M5 27l4-8 4 8zm10 0 5-13 4 13zm9 0 5-18 5 18zm11 0 4-9 4 9z"/>',
    '<path fill="#876954" d="M11 36q2-8 5 0v5h-5zm7-1q2-10 5 0v6h-5zm7 0q2-10 5 0v6h-5zm7 1q2-8 5 0v5h-5z"/>'
  ].join(''),
  'm-sanyang': [
    '<path fill="#ebd2a3" stroke="#6c6853" stroke-width="1.2" d="M5 28h36l-7 11H12zM10 22h26v6H10zm5-8h18v8H15zm4-5h3v5h-3zm9 0h3v5h-3z"/>',
    '<path stroke="#496f6f" stroke-width="2" d="M10 31h27m-22-6h17m-13-8h10"/>',
    '<path fill="none" stroke="#70a8a2" stroke-width="1.5" d="M3 42q4-3 8 0t8 0 8 0 8 0 9 0"/>'
  ].join(''),
  'm-baqi': [
    '<path fill="#ad776a" stroke="#73483d" stroke-width="1.2" d="M5 16h38v26H5zM8 11h32v5H8z"/>',
    '<path fill="#e4bc92" d="M5 22h38v2H5zm0 9h38v2H5z"/>',
    '<path fill="#526b61" stroke="#e8c7a7" stroke-width="1" d="M10 24h5v6h-5zm9 0h5v6h-5zm9 0h5v6h-5zm8 0h4v6h-4zM8 35h7v5H8zm12 0h9v7h-9zm15 0h6v5h-6z"/>'
  ].join(''),
  'm-guqintai': [
    '<path fill="#c99361" stroke="#775338" stroke-width="1.15" d="M8 25h32v14H8zM5 41h38v3H5z"/>',
    '<path fill="#6b8476" stroke="#426258" stroke-width="1.15" d="M3 25q8-3 14-11h14q6 8 14 11z"/>',
    '<path fill="#f1d396" stroke="#956a49" stroke-width="1" d="M14 31q10-3 17 0v5q-7 3-17 0z"/>',
    '<path stroke="#8b6246" stroke-width=".9" d="M16 33h12m-12 1h12"/>'
  ].join(''),
  'm-mulan-tianchi': [
    '<path fill="#74986b" stroke="#527651" stroke-width="1.2" stroke-linejoin="round" d="m3 32 10-21 7 9L31 6l14 26z"/>',
    '<path fill="#78bcaf" stroke="#3b867d" stroke-width="1.3" d="M21 24q10-6 11 0c1 4-10 5-7 8 2 2 12 1 15 4 8 8-32 10-35 3q-3-5 11-8 9-2 5-7z"/>',
    '<path fill="none" stroke="#e4f2da" stroke-width="1.6" stroke-linecap="round" d="M14 38q8-2 15 0"/>'
  ].join(''),
  'm-mulan-shan': [
    '<path fill="#678860" stroke="#49694d" stroke-width="1.3" stroke-linejoin="round" d="M3 42 12 28l7-6 5-8 8 11 7 4 6 13z"/>',
    '<path fill="#c07948" stroke="#794a33" stroke-width="1.2" d="M17 15h14v8H17z"/>',
    '<path fill="#edb151" stroke="#9a6237" stroke-width="1.2" stroke-linejoin="round" d="M13 16q7-3 11-11 4 8 11 11z"/>',
    '<path fill="none" stroke="#f1d7a8" stroke-width="2" stroke-linecap="round" d="m10 40 9-6 3 2 7-9"/>'
  ].join(''),
  'm-mulan-grass': [
    '<path fill="#a8be71" stroke="#6a8c53" stroke-width="1.3" d="M3 31q13-10 22-5 9-6 20 3v13H3z"/>',
    '<path fill="#b96d75" d="M17 19h2l3-5 3 1 4-5 2 2-1 4 5 1 1 4-5 2-3 4 1 6h-3l-2-7-4 1-3 6h-3l3-8 1-6-4 3-2-1z"/>',
    '<circle cx="11" cy="35" r="2" fill="#e4a3a6"/><circle cx="35" cy="36" r="2" fill="#e4a3a6"/><circle cx="22" cy="38" r="2" fill="#f0cf74"/>'
  ].join(''),
  'm-mulan-yunwu': [
    '<path fill="#83a66e" stroke="#5c7756" stroke-width="1.2" d="M3 36 14 17l7 8 9-12 15 23v6H3z"/>',
    '<path fill="#f0acc1" stroke="#aa677f" stroke-width="1.3" d="M19 13q-3-6 2-7 4 0 5 5 3-5 7-3 4 4-2 8 6 1 5 5-2 4-7 2-2 6-6 4-4-2-1-6-6 1-7-3-1-4 4-5z"/>',
    '<circle cx="26" cy="17" r="2.4" fill="#d88c4f"/>'
  ].join(''),
  'm-wenjin': [
    '<path fill="#dbc6a5" stroke="#8e775f" stroke-width="1.2" d="M6 26h36v15H6z"/>',
    '<path fill="#5b706a" stroke="#45574e" stroke-width="1.2" stroke-linejoin="round" d="M3 27l8-8h8l3-7h4l3 7h8l8 8z"/>',
    '<path fill="#925743" d="M18 29h12v12H18zm-8 0h3v7h-3zm25 0h3v7h-3z"/>',
    '<path stroke="#8e775f" stroke-linecap="round" stroke-width="1.6" d="M4 42h40M21 32h6"/>'
  ].join(''),
  'm-zhangdu': [
    '<path fill="#77aeb0" stroke="#467d80" stroke-width="1.2" d="M3 33q13-2 22 0t20 0v8H3z"/>',
    '<path stroke="#86583d" stroke-width="1.8" stroke-linecap="round" d="M11 35V16m13 18V9m12 26V16"/>',
    '<path fill="#bb773d" d="M6 29l5-17 6 17zm11-4 7-20 7 20zm13 4 6-17 6 17z"/>',
    '<path fill="none" stroke="#e0f2dc" stroke-width="1.2" stroke-linecap="round" d="M7 37h9m7 3h15"/>'
  ].join(''),
  'm-gardenexpo': [
    '<path fill="#8dbb89" d="M3 34q3-15 11-14 5 0 8 8 7-11 14-9 9 3 9 15v7H3z"/>',
    '<path fill="#e1b27d" stroke="#925d47" stroke-width="1.2" d="M11 29h12v8H11zm17-8h10v15H28z"/>',
    '<path fill="#587c64" stroke="#3c604e" stroke-width="1.2" stroke-linejoin="round" d="M7 30q7-4 10-10 3 6 10 10zM25 22q6-4 8-9 3 5 9 9z"/>',
    '<path fill="none" stroke="#b27a62" stroke-width="1.7" stroke-linecap="round" d="M5 40q18-12 38 0"/>'
  ].join(''),
  'm-jinyinhu': [
    '<path fill="#8bc2a8" stroke="#528d77" stroke-width="1.2" d="M4 28q15-8 26-5 14 3 14 10 0 7-19 9Q4 41 4 28z"/>',
    '<path fill="none" stroke="#5b8d58" stroke-width="1.5" stroke-linecap="round" d="M22 32V21M12 33l-3-9m26 10 4-9"/>',
    '<path fill="#e4a1ad" stroke="#b36d7b" stroke-width="1.2" d="M22 25q-7-2-9-8 4 0 6 2-2-5 3-9 5 4 3 9 3-2 7-2-2 6-10 8z"/>',
    '<path fill="none" stroke="#e3f0d8" stroke-width="1.4" stroke-linecap="round" d="M12 35q5-2 10 0t10 0"/>'
  ].join(''),
  'm-jiuzhen': [
    '<circle cx="33" cy="15" r="5" fill="#e8ac54"/>',
    '<path fill="#709866" stroke="#4c7955" stroke-width="1.25" stroke-linejoin="round" d="m3 40 12-24 6 10 7-7 17 21z"/>',
    '<path fill="none" stroke="#f1deb3" stroke-width="2" stroke-linecap="round" d="m14 39 5-4-2-3 5-3"/>'
  ].join(''),
  'm-houguan': [
    '<path fill="#85b8ba" stroke="#4e8f91" stroke-width="1.25" d="M4 27q19-5 40 0v13H4z"/>',
    '<path fill="none" stroke="#8f5747" stroke-width="2.6" stroke-linecap="round" d="M5 33q19-21 38 0"/>',
    '<path fill="none" stroke="#8f5747" stroke-width="1.5" stroke-linecap="round" d="M8 30v7m8-13v9m8-11v7m8-5v9m8-3v7"/>',
    '<path fill="#c99653" d="m8 18 3-5 3 4 3-2v5H8zm28-1 3-5 2 4 3-1-1 4h-6z"/>'
  ].join(''),
  'm-longling': [
    '<path fill="#6f966a" stroke="#4c7652" stroke-width="1.2" d="M3 35q9-13 18-10 8-12 15-5 4 5 9 8v11H3z"/>',
    '<path fill="#92c6ad" stroke="#5b9c84" stroke-width="1.2" d="M5 35q9-5 15-1 8 3 23-1v8H5z"/>',
    '<path fill="#e7a2ad" stroke="#b97683" stroke-width="1.2" d="M16 36q-7-2-7-7 4 1 5 3 0-5 2-7 4 3 3 7 3-2 6-1-2 5-9 5z"/>'
  ].join(''),
  'm-hannan-airport': [
    '<path fill="#8eb5be" stroke="#537e8d" stroke-width="1.3" stroke-linejoin="round" d="m6 23 13-2 4-12 4-2-1 13 10-1q6 0 6 3 0 3-6 4l-10 1 3 11-4 1-6-11-10 2-4-7z"/>',
    '<path fill="none" stroke="#816f62" stroke-width="1.5" stroke-linecap="round" d="M42 17v9m-28 7-3 3m22 1h8"/>'
  ].join(''),
  'm-zhuwan': [
    '<path fill="#87bdbc" stroke="#518f90" stroke-width="1.2" d="M3 35q10-3 20-1 13 2 22-3v10H3z"/>',
    '<path fill="#f4e3bf" stroke="#8a7761" stroke-width="1.2" d="M6 24h14v10H6zm14-4h16v14H20zm16 7h7v7h-7z"/>',
    '<path fill="#555b5a" d="m3 25 10-8 10 8zm14-4 11-10 11 10zm17 7 6-6 5 6z"/>',
    '<path fill="#9b6c4c" d="M11 28h4v6h-4zm14-2h5v8h-5z"/>'
  ].join(''),
  'm-bafen': [
    '<circle cx="13" cy="17" r="5" fill="#eba656"/>',
    '<path fill="#91ae79" stroke="#527958" stroke-width="1.2" stroke-linejoin="round" d="M3 37 13 25l6 3 11-17 15 26z"/>',
    '<path fill="#88b8b6" d="M4 36q10-2 22 0 10 2 18-1v7H4z"/>',
    '<path fill="none" stroke="#f6dfaf" stroke-width="1.7" stroke-linecap="round" d="m13 35 12-6-3-3 6-7"/>'
  ].join(''),
  'm-liangxiang': [
    '<path fill="#81b9b5" stroke="#4d8b8d" stroke-width="1.2" d="M3 28q20-8 42 1v10H3z"/>',
    '<path fill="#a2b97c" d="M4 37q16-6 41-4v9H4z"/>',
    '<path fill="#e7b56b" stroke="#a56b45" stroke-width="1.3" stroke-linejoin="round" d="m17 34 10-17 11 17z"/>',
    '<path fill="#986846" d="m24 34 3-9 4 9z"/>',
    '<circle cx="12" cy="19" r="4" fill="#e0a35b"/>'
  ].join('')
};
