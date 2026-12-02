/* ============================================================
   PIXEL QUEST — Configuration cloud (Supabase)
   ------------------------------------------------------------
   Laisse supabaseUrl et supabaseAnonKey vides pour rester en
   mode 100 % local-first (aucune donnée envoyée).

   Pour activer le partage entre appareils, suis SUPABASE.md :
   1. crée un projet gratuit sur supabase.com ;
   2. exécute supabase/schema.sql dans l'éditeur SQL ;
   3. colle ci-dessous l'URL du projet et la clé « anon public ».

   La clé « anon » est publique : elle est protégée par les
   règles RLS définies dans le schéma. Ne mets JAMAIS la clé
   « service_role » ici.
   ============================================================ */

window.PQ_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",

  // Responsables du club qui voient l'espace « Coach ».
  coachEmails: ["davidaidasso252@gmail.com"],
};
