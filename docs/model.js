const dims = [
  [
    "Autonomia",
    "Apenas sugere",
    "Executa após validação",
    "Executa sem aprovação",
  ],
  [
    "Tipo de decisão",
    "Organização de conteúdo",
    "Recomendação operacional",
    "Afeta direitos ou acesso",
  ],
  [
    "Dados e sensibilidade",
    "Públicos ou sintéticos",
    "Pessoais ou internos",
    "Sensíveis ou biométricos",
  ],
  ["Escala", "Piloto restrito", "Uma área", "Várias áreas ou público externo"],
  [
    "Reversibilidade",
    "Reversão imediata",
    "Exige intervenção",
    "Difícil ou irreversível",
  ],
  [
    "Grupos afetados",
    "Equipe do projeto",
    "Clientes ou trabalhadores",
    "Crianças ou grupos vulneráveis",
  ],
];
function assess(values) {
  if (
    !Array.isArray(values) ||
    values.length !== 6 ||
    !values.every((v) => [0, 1, 2].includes(v))
  )
    throw Error("Informe seis valores inteiros de 0 a 2.");
  const score = values.reduce((a, b) => a + b, 0);
  const flags = dims
    .filter((d, i) => [1, 2, 4, 5].includes(i) && values[i] === 2)
    .map((d) => d[0]);
  return {
    score,
    flags,
    priority:
      flags.length || score >= 8 ? "Alta" : score >= 4 ? "Média" : "Baixa",
  };
}
if (typeof module !== "undefined") module.exports = { assess, dims };
