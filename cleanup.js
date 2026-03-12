import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function cleanup() {

  const today = new Date().toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("birthday_wishes")
    .select("*")
    .lt("birthday_date", today);

  if (error) {
    console.error("Database error:", error);
    return;
  }

  if (!data || data.length === 0) {
    console.log("No expired birthdays.");
    return;
  }

  for (const wish of data) {

    const files = [
      ...(wish.photos || []),
      ...(wish.videos || [])
    ];

    for (const file of files) {

      const fileName = file.split("/").pop();

      await supabase.storage
        .from("birthday-media")
        .remove([fileName]);

    }

    await supabase
      .from("birthday_wishes")
      .delete()
      .eq("id", wish.id);

  }

  console.log("Cleanup completed");

}

cleanup();