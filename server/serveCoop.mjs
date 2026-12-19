import { createCoopHttp } from './coopHttp.mjs';

const {server,stop}=createCoopHttp();
server.listen(Number(process.env.PORT??8787),'0.0.0.0');
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{stop();server.close();});
