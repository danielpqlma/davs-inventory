async function pingSupabase(env, cron) {
  const baseUrl = env.SUPABASE_URL;
  const apiKey = env.SUPABASE_PUBLISHABLE_KEY;

  if (!baseUrl || !apiKey) {
    console.error(
      JSON.stringify({
        message: 'Supabase keep-alive skipped: missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY',
        cron,
      })
    );
    return;
  }

  const endpoint = `${baseUrl.replace(/\/$/, '')}/rest/v1/products?select=id&limit=1`;
  const headers = {
    apikey: apiKey,
    Accept: 'application/json',
  };

  if (!apiKey.startsWith('sb_publishable_') && !apiKey.startsWith('sb_secret_')) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const response = await fetch(endpoint, {
    method: 'GET',
    headers,
  });

  await response.body?.cancel();

  if (!response.ok) {
    console.error(
      JSON.stringify({
        message: 'Supabase keep-alive failed',
        cron,
        status: response.status,
      })
    );
    throw new Error(`Supabase keep-alive failed with status ${response.status}`);
  }

  console.log(
    JSON.stringify({
      message: 'Supabase keep-alive succeeded',
      cron,
      status: response.status,
    })
  );
}

export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },

  async scheduled(controller, env, _ctx) {
    await pingSupabase(env, controller.cron);
  },
};


