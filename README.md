# Forma — composição corporal

Abra index.html em um navegador moderno. Selecione Nova pessoa, informe nome ou apelido e altura e use Nova avaliação para registrar as medidas. As circunferências e o percentual de gordura são opcionais. Há uma avaliação por pessoa por dia.

Os dados ficam em localStorage, sem criptografia ou autenticação. Outros usuários do mesmo perfil do navegador e scripts da mesma origem podem acessá-los. Use dados fictícios para testes. Não use em computadores compartilhados. Limpar o armazenamento apaga os registros. O CSV exporta as avaliações da pessoa selecionada para consulta. IMC e massa magra são recalculados. Nunca publique esses arquivos no repositório.

Para publicar, em Settings → Pages escolha Deploy from a branch, main e / (root). O site funciona sem dependências ou compilação.

## Sincronização opcional

O modo local permanece disponível com `window.formaConfig = null`. Para ativar a nuvem, aplique a migração em `supabase/migrations/001_forma.sql` em um projeto Supabase com autenticação por e-mail, confirmação de e-mail e senha. Configure a URL de destino de confirmação para a página do Forma. Defina `window.formaConfig` em config.js como um objeto com os campos `url` e `publishableKey`. Use apenas a URL HTTPS do projeto e a chave pública sb_publishable_. Nunca publique credenciais administrativas. O cliente oficial supabase-js 2.121.0 está em vendor.

Uma conta nova não tem acesso a perfis de outras contas. Para copiar perfis, entre no navegador que contém os originais e confira o destino antes de confirmar. A cópia para uma conta vazia não exclui os dados locais. Sair da conta volta ao modo local. Em dispositivos compartilhados, outras pessoas ainda podem ver os perfis locais. Faça novas avaliações com a conta conectada. Use Sincronizar para buscar alterações de outros dispositivos. O app também consulta o banco ao voltar ao primeiro plano.

A administração de acessos é feita no servidor. Após autorização, um registro em forma_access vincula o UUID de um usuário autenticado ao UUID de um perfil. O acesso de leitura permite visualizar o perfil inteiro e exportar o histórico. A edição inclui nome, altura, avaliações e metas. Somente a conta proprietária pode excluir o perfil. Não conceda acesso a um perfil com base apenas no nome.
