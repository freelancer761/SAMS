import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const proxy = { '/api': 'http://127.0.0.1:8080', '/health': 'http://127.0.0.1:8080' };
export default defineConfig({plugins:[react()],server:{port:3000,strictPort:true,host:'127.0.0.1',proxy},preview:{port:4173,strictPort:true,host:'127.0.0.1',proxy}});
