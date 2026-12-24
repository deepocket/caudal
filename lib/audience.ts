// Who Caudal is for: the market, what it sells, to whom, and who uses it.
export const market = "Para distribuidoras de material quirúrgico y equipo médico en México.";

export const audience = [
  { key: "especialidades", term: "Las especialidades", detail: "Artroscopía, ortopedia y afines." },
  {
    key: "productos",
    term: "Lo que venden",
    detail: "Material estéril con lote, instrumental y equipo con número de serie.",
  },
  { key: "clientes", term: "A quién le venden", detail: "Hospitales, clínicas, cirujanos y otras distribuidoras." },
  { key: "equipo", term: "Quién lo usa", detail: "Ventas, almacén, administración y dirección." },
] as const;

export type AudienceKey = (typeof audience)[number]["key"];
