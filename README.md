# Forma — composição corporal

Abra index.html em um navegador moderno. Selecione Nova pessoa, informe nome ou apelido e altura e use Nova avaliação para registrar as medidas. As circunferências e o percentual de gordura são opcionais. Há uma avaliação por pessoa por dia.

Os dados ficam em localStorage, sem criptografia ou autenticação. Outros usuários do mesmo perfil do navegador e scripts da mesma origem podem acessá-los. Use dados fictícios para testes. Não use em computadores compartilhados. Limpar o armazenamento apaga os registros. O CSV exporta as avaliações da pessoa selecionada para consulta. IMC e massa magra são recalculados. Nunca publique esses arquivos no repositório.

Para publicar, em Settings → Pages escolha Deploy from a branch, main e / (root). O site funciona sem dependências ou compilação.

## Sincronização opcional

O modo local permanece disponível com `window.formaConfig = null`. Para ativar a nuvem, aplique em ordem as migrações de `supabase/migrations/` em um projeto Supabase com autenticação por e-mail, confirmação de e-mail e senha. Configure a URL de destino de confirmação para a página do Forma. Defina `window.formaConfig` em config.js como um objeto com os campos `url` e `publishableKey`. Use apenas a URL HTTPS do projeto e a chave pública sb_publishable_. Nunca publique credenciais administrativas. O cliente oficial supabase-js 2.121.0 está em vendor.

Uma conta nova não tem acesso a perfis de outras contas. Para copiar perfis, entre no navegador que contém os originais e confira o destino antes de confirmar. A cópia para uma conta vazia não exclui os dados locais. Sair da conta volta ao modo local. Em dispositivos compartilhados, outras pessoas ainda podem ver os perfis locais. Faça novas avaliações com a conta conectada. Use Sincronizar para buscar alterações de outros dispositivos. O app também consulta o banco ao voltar ao primeiro plano.

A administração de acessos é feita no servidor. Após autorização, um registro em forma_access vincula o UUID de um usuário autenticado ao UUID de um perfil. O acesso de leitura permite visualizar o perfil inteiro e exportar o histórico. A edição inclui nome, altura, avaliações e metas. Somente a conta proprietária pode excluir o perfil. Não conceda acesso a um perfil com base apenas no nome.

## Estimativas para adultos

O US Navy usa logaritmos de base 10 com comprimentos convertidos de centímetros para polegadas. A fórmula feminina usa cintura, quadril, pescoço e altura. A masculina usa abdômen na altura do umbigo, pescoço e altura. Não há estimativa sem os dados necessários. Gordura informada e massa magra baseada nesse valor continuam separadas. O cálculo usa o sexo e a altura atuais do perfil.

A posição 9 de cada registro (contando a partir de zero) guarda o pescoço opcional em centímetros. A posição 10 só existe quando o valor foi estimado retrospectivamente e vale true. O histórico e a exportação sinalizam esses casos. Novas avaliações começam com o pescoço vazio.

## Compartilhar

A conta proprietária pode criar um link de leitura para dois perfis próprios e cancelá-lo em Compartilhar. O código aleatório no fragmento do endereço funciona como credencial. Qualquer pessoa com o link pode consultar os dois históricos, inclusive atualizações e metas. Evite compartilhá-lo em espaços públicos. O visitante usa uma consulta restrita, sem acesso direto às tabelas. O cancelamento impede novas consultas e a página aberta verifica o acesso a cada minuto. Cópias já feitas por terceiros permanecem com eles.
