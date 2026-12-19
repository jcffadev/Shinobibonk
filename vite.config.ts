import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { attachCoop } from './server/coopRooms.mjs';

export default defineConfig({
  plugins: [
    react(),
    {
      name:'shinobibonk-coop',
      configureServer(server){if(server.httpServer)attachCoop(server.httpServer);},
      configurePreviewServer(server){if(server.httpServer)attachCoop(server.httpServer);},
    },
  ],
});
