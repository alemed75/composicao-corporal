# Forma — composição corporal

Abra index.html em um navegador moderno. Selecione Nova pessoa, informe nome ou apelido e altura e use Nova avaliação para registrar as medidas. As circunferências e o percentual de gordura são opcionais. Há uma avaliação por pessoa por dia.

Os dados ficam em localStorage, sem criptografia ou autenticação. Outros usuários do mesmo perfil do navegador e scripts da mesma origem podem acessá-los. Use dados fictícios para testes. Não use em computadores compartilhados. Limpar o armazenamento apaga os registros. O CSV exporta as avaliações da pessoa selecionada e permite copiar o texto do CSV para Importar medidas no mesmo formato. Datas repetidas são ignoradas. IMC e massa magra são recalculados. Nunca publique esses arquivos no repositório.

Para publicar, em Settings → Pages escolha Deploy from a branch, main e / (root). O site funciona sem dependências ou compilação.
