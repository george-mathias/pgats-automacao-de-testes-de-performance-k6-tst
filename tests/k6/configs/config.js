let localConfig = {};

try {
  // Tenta ler o config.json (funciona no seu Windows)
  localConfig = JSON.parse(open('./config.json'));
} catch (_) {
  // No GitHub Actions o arquivo não existe; o erro é ignorado silenciosamente
}

// Mescla o config.json com as variáveis de ambiente do sistema (__ENV).
// Se a mesma chave existir nos dois, o __ENV tem prioridade.
export const env = Object.assign({}, localConfig, __ENV);
