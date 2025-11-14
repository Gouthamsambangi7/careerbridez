import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  window.SUPABASE_CONFIG.URL,
  window.SUPABASE_CONFIG.ANON_KEY
);

export default function LoginButton() {
  const handleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
    });
    if (error) console.error(error);
  };

  return (
    <button
      onClick={handleLogin}
      className="px-4 py-2 bg-brand-accent text-white rounded-lg hover:bg-brand-accent-light"
    >
      Login with Google
    </button>
  );
}
