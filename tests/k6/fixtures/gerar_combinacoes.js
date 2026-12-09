import { readFileSync, writeFileSync } from 'fs';

// Lê o ficheiro com as 3 listas de 50 itens
const data = JSON.parse(readFileSync('./usersBruto.fixture.json', 'utf8'));

const allUsers = [];

// Faz a combinação de todos com todos (50 x 50 x 50 = 125.000)
for (const firstName of data.name) {
  for (const middleName of data.middleName) {
    for (const surname of data.surname) {
      allUsers.push({
        name: `${firstName} ${middleName} ${surname}`,
        email: `${firstName}${middleName}${surname}`.replaceAll(' ', '')
      });
    }
  }
}

// Guarda tudo num novo ficheiro JSON
writeFileSync('./users.fixture.json', JSON.stringify(allUsers, null, 2));

console.log(`Ficheiro gerado com sucesso! Total: ${allUsers.length} nomes.`);
