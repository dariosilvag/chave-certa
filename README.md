# Chave Certa · app do corretor (demonstração)

App para corretor de imóveis com **dados fictícios**, feito para mostrar a ideia a corretores e imobiliárias.

## O que tem

- **Hoje**: retornos para fazer (com atrasados), visitas do dia, exclusividades vencendo e leads esfriando.
- **Leads**: funil (Novos → Em contato → Visita → Proposta → Documentação → Fechado), arrastar no computador, histórico, próximo retorno obrigatório e mensagens prontas de WhatsApp por etapa.
- **Imóveis**: carteira com status, exclusividade, proprietário e cruzamento automático imóvel × perfil do cliente (nota de 0 a 100%).
- **Agenda**: visitas por dia, confirmação pelo WhatsApp e registro de "como foi".
- **Documentos em PDF**: ficha de visita (protege a comissão), proposta de compra, recibo de sinal, autorização de venda com exclusividade e ficha do imóvel.
- **Comissões**: cálculo e divisão (imobiliária, captação, venda, parceria), parcelas a receber, atrasadas e gráfico por mês.

## Como a demonstração funciona

- Site estático, sem servidor e sem chaves. Os dados ficam no `localStorage` de cada visitante.
- As datas são calculadas a partir de hoje: sempre há retornos, visitas e comissões a vencer.
- As imagens dos imóveis são ilustrações geradas em SVG (`casa.js`), sem fotos reais.
- Ajustes → *Restaurar dados fictícios* volta tudo ao início.
- Os modelos de documento são de demonstração: revise com o jurídico ou o CRECI antes de usar com clientes reais.

## Arquivos

- `dados.js`: dados fictícios, armazenamento, regras de comissão e de compatibilidade.
- `app.js`: telas e ações. `pdf.js`: modelos de documento (pdfmake). `casa.js`: ilustrações.
- `index.html`: estilos e página. `vendor/`: pdfmake e fonte EB Garamond.

## Publicar

Vercel → *Add New Project* → importe o repositório → *Framework: Other*, sem build → *Deploy*.

## Testar no computador

```
python3 -m http.server 8080   # depois abra http://localhost:8080
```
