/* ============================================================
   PIXEL QUEST — Configuration cloud (Supabase)
   ------------------------------------------------------------
   Le mode cloud est ACTIF : comptes, progression, équipes et
   classement sont partagés entre les appareils du club.

   La clé « publishable » est publique par conception : elle est
   protégée par les règles RLS définies dans supabase/schema.sql.
   Ne mets JAMAIS la clé « secret » ou « service_role » ici.

   Pour revenir au mode 100 % local-first, vide les deux valeurs.
   ============================================================ */

window.PQ_CONFIG = {
  supabaseUrl: "https://hizildprrcdwymcehoss.supabase.co",
  supabaseAnonKey: "sb_publishable_h6LEe506pfEHNm0Cgzl5Sg_HQDaWzAD",

  // Responsables du club qui voient l'espace « Coach ».
  coachEmails: ["davidaidasso252@gmail.com"],
};
