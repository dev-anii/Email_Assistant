import React, { useState } from 'react';
import Head from 'next/head';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            staleTime: 30000,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <Head>
        <title>EmailAI Assistant | Intelligent Operations Platform</title>
        <meta
          name="description"
          content="Production-ready intelligent email operations platform connected directly to Gmail with AI summarization, contextual replies, and priority triage."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main className="min-h-screen bg-background text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
        <Component {...pageProps} />
      </main>
    </QueryClientProvider>
  );
}
