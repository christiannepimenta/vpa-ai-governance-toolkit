# VPA · AI Governance Toolkit

[English documentation](README.en.md) · Interface em português · v0.1.0

Uma implementação experimental de Ver, Pesar, Agir, de Christianne Pimenta, para inventariar usos de IA e registrar a revisão de cada sistema. Funciona offline. Nenhum serviço de IA, chave de API ou cadastro é necessário.

## Primeiro uso

Abra `docs/index.html` com os demais arquivos da pasta presentes ou execute `node server.js` com Node.js 22 e acesse http://127.0.0.1:8080. Use sempre a mesma origem e o mesmo navegador. Para uma demonstração, clique em **Explorar 3 exemplos**, abra **Triagem de currículos** e percorra as quatro abas. Salvar um exemplo cria uma cópia editável no inventário.

1. **Ver** — cadastre sistema, área, responsável, modelo, finalidade e categorias de dados. Use funções ou equipes em vez de nomes de pessoas.
2. **Pesar** — selecione uma resposta para cada dimensão. Para salvar o cadastro, preencha o sistema, o responsável e as seis notas.
3. **ARA e AIES** — documente causa, controle, teste, risco residual, impactos, alternativas, contestação e reparação. Estes formulários resumidos são pontos de partida para revisão humana.
4. **Agir** — registre a decisão, sua autoria e justificativa. Inclua uma ação, prazo, indicador, resultado e próxima revisão. Reabra o cadastro para atualizar o monitoramento.

A busca e o filtro limitam a tabela e as exportações. Os indicadores consideram todo o conjunto em exibição. Para PDF, escolha **Salvar como PDF** no diálogo de impressão. Excel gera uma planilha XLSX. O backup JSON sempre contém o inventário real, mesmo durante a demonstração. Importar acrescenta registros, inclusive duplicatas.

## Pontuação experimental

As opções valem 0, 1 e 2 na ordem exibida. A soma vai de 0 a 12. De 0 a 3 a prioridade de revisão é baixa, de 4 a 7 média e de 8 a 12 alta. Nota 2 em tipo de decisão, dados, reversibilidade ou grupos afetados eleva a prioridade para alta. Por exemplo, [0,2,0,0,0,0] soma 2 e exige revisão com prioridade alta nesta configuração. Os parâmetros em `docs/model.js` são uma proposta para validação. Não representam pesos oficiais do livro, decisão automática, auditoria, certificação ou classificação jurídica.

## Privacidade e limites

Aplicação individual. Os registros ficam no localStorage do navegador, sem autenticação, criptografia própria, histórico de versões ou sincronização. Sessões privadas, limpeza de dados ou mudança de endereço podem tornar os registros indisponíveis. Mantenha backups protegidos. Evite dados pessoais, credenciais e informações empresariais. Não coloque backups na pasta pública ou no Git. Use dados fictícios em testes. Não exponha a API sem controles de acesso.

## API e Docker

Execute `node --test` para testar a regra e as rotas. A API não persiste cadastros. GET /api/v1/dimensions devolve as dimensões e opções em ordem. POST /api/v1/assess recebe seis inteiros de 0 a 2. Retorna 400 se inválido e 413 para corpo acima do limite de 2048 caracteres.

```sh
docker build -t vpa .
docker run --rm -p 127.0.0.1:8080:8080 vpa
```

```sh
curl -H 'Content-Type: application/json' -d '{"values":[0,2,0,0,0,0]}' http://127.0.0.1:8080/api/v1/assess
```

Resposta esperada

```json
{"score":2,"flags":["Tipo de decisão"],"priority":"Alta"}
```

## Publicação e contribuições

Para GitHub Pages selecione Settings → Pages → Deploy from a branch → main → /docs. O site estático funciona sem servidor e não hospeda a API. Não publique dados de usuários junto ao site. Consulte [CONTRIBUTING.md](CONTRIBUTING.md).

## Referências para consulta

- [ISO/IEC 42001](https://www.iso.org/standard/42001)
- [Regulamento (UE) 2024/1689](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)
- [PL 2338/2023 no Senado](https://www12.senado.leg.br/ecidadania/visualizacaomateria?id=157233)

## Licença

Código original sob [Apache-2.0](LICENSE). O livro, materiais de cursos, marcas e sistemas externos não integram esta distribuição. O componente fflate 0.8.4 mantém sua [licença MIT](docs/fflate-LICENSE.txt).
