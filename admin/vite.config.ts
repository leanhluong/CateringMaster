import { defineConfig } from 'vite'
import EnvironmentPlugin from 'vite-plugin-environment';

export default defineConfig({
    plugins: [
        EnvironmentPlugin({
          API_URL: 'https://api.example.com'
        })
      ],
    resolve: {
        alias: {
            src: "/src",
        }
    }
})
