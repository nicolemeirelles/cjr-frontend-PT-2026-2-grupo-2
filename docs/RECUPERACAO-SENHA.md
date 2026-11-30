# Recuperação de senha

A opção “Esqueceu sua senha?” do login abre `/recuperar-senha`. Após solicitar o link, o usuário recebe uma mensagem que orienta conferir a caixa de entrada e o spam, sem revelar se o e-mail está cadastrado.

O link recebido abre `/redefinir-senha#token=...`. A tela pede a nova senha e sua confirmação, permite mostrar os campos e apresenta erros de validação, indisponibilidade ou link expirado. Após concluir, remove o token da barra de endereço e oferece o retorno ao login. Acentos, espaços e maiúsculas são preservados.

As rotas `POST /api/auth/forgot-password` e `POST /api/auth/reset-password` validam a origem e encaminham apenas os campos necessários ao backend configurado em `API_URL`. Respostas não são armazenadas em cache. A redefinição bem-sucedida apaga o cookie de sessão deste navegador.

É necessário integrar o backend com as rotas `/auth/forgot-password` e `/auth/reset-password` e configurar nele `FRONTEND_URL` e `MAIL_FROM`. O envio usa `MAIL_PROVIDER=resend` com `RESEND_API_KEY`, ou `MAIL_PROVIDER=brevo` com `BREVO_API_KEY`. A chave de envio não deve ser configurada no frontend. Sem o envio configurado, a interface mostra indisponibilidade.

Atende RF14, RF15, US08 e US09.
