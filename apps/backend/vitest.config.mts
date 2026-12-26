import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    env: {
      STRIPE_SECRET_KEY: 'sk_test_placeholder',
      STRIPE_WEBHOOK_SECRET: 'whsec_placeholder',
      R2_ACCOUNT_ID: 'account',
      R2_BUCKET_NAME: 'default-bucket',
      API_URL: 'https://api.example.com',
    },
  },
});
