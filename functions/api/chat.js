import knowledge from '../../assets/chat/knowledge.json';
import visits from '../../assets/visit-details.json';
import { handleChat, makeIndex } from '../_chat/core.mjs';

const index = makeIndex(knowledge);

export const onRequest = ({ request, env }) => handleChat(request, env, index, visits);
