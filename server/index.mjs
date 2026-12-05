import { createKavachServer } from './app.mjs';

const port = Number(process.env.PORT || 3001);
const { server } = createKavachServer();

server.listen(port, () => {
  console.log(`KavachPause API & signaling server listening on http://localhost:${port}`);
});
