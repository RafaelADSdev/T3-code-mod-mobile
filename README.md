<img src="./icon.svg" width="76" alt="Ícone do Rafa Code">

# Rafa Code para Android

**Mod independente do [T3 Code Mobile](https://github.com/pingdotgg/t3code/tree/3ba10f40a5de3506f5f72996027c193ab01dee78/apps/mobile)**, com interface em português do Brasil e navegação inspirada no OpenCode. Este projeto é mantido pela comunidade e não tem vínculo, aprovação ou suporte da T3 Tools, Inc.

[**Baixar APK para Android ARM64**](https://github.com/RafaelADSdev/T3-code-mod-mobile/releases/latest/download/Rafa-Code-arm64-v8a.apk) · [Notas da versão e SHA-256](https://github.com/RafaelADSdev/T3-code-mod-mobile/releases/latest)

<p>
  <img src="./docs/01-conversas.png" alt="Lista de conversas" width="30%">
  <img src="./docs/10-menu-escuro.png" alt="Menu lateral em modo escuro" width="30%">
  <img src="./docs/02-nova-sessao.png" alt="Seleção de projeto" width="30%">
</p>

Prévias renderizadas com React Native Web e dados de exemplo. [Ver ajustes](./docs/08-ajustes-escuro.png) · [Ver uso](./docs/05-uso.png)

## O que muda no celular

- A lista mostra ícones dos projetos, títulos em até duas linhas, horários e provedores.
- Uma barra inferior reúne os atalhos de navegação. O lápis à direita inicia uma conversa.
- O menu lateral permite abrir outras conversas sem sair do rascunho.
- A nova sessão oferece atalhos para os projetos. O seletor de ambiente aparece quando há várias opções ou a conexão está offline.
- As telas de uso e ajustes seguem a mesma paleta nos temas claro e escuro.

## Instalação e conexão

1. No Android ARM64, baixe o arquivo `Rafa-Code-arm64-v8a.apk` em **Releases → Assets**. O arquivo “Source code” contém o código do mod.
2. Abra o APK pelo gerenciador de arquivos. Se o Android pedir, autorize essa origem para a instalação e remova a permissão depois.
3. Abra **Rafa Code** e entre em **Configurações → Conta T3** com a mesma conta vinculada ao computador. Se a tela de boas-vindas oferecer o login, você já pode entrar por ali.
4. Abra **Ambientes**, selecione seu computador e escolha um projeto. Toque no lápis para iniciar uma sessão.

### Se o instalador informar que não encontrou o certificado

Na versão 1.1.0, há um [APK de teste com assinatura v2](https://github.com/RafaelADSdev/T3-code-mod-mobile/releases/download/v1.1.0/Rafa-Code-1.1.0-assinatura-v2.apk). Ele contém os mesmos arquivos do app e usa o mesmo certificado da versão principal. A diferença é o uso dos esquemas v1 e v2, sem o bloco v3. O resultado em aparelhos que apresentam a falha ainda precisa de confirmação. Mantenha o Play Protect ativado.

Confira o SHA-256 específico dessa variante nas [notas da versão](https://github.com/RafaelADSdev/T3-code-mod-mobile/releases/tag/v1.1.0). O arquivo SHA256SUMS.txt da versão 1.1.0 cobre apenas o APK principal.

### Usar fora de casa com T3 Connect

A versão 1.1.0 inclui a configuração pública de login e do relay do **T3 Connect**. O computador precisa estar ligado, conectado à internet e com o T3 em execução. No computador, confira **Settings → Sharing & access → T3 Connect**. Se o host exigir aprovação de novos dispositivos, autorize o celular em um dispositivo já vinculado. [Guia do T3 Connect](https://github.com/pingdotgg/t3code/blob/3ba10f40a5de3506f5f72996027c193ab01dee78/docs/user/remote-access.md)

O login usa os serviços do T3 e do Clerk. A disponibilidade dos métodos de autenticação depende do provedor e pode variar no pacote independente. O login de ponta a ponta em Android ainda precisa de validação. Para usar uma conexão direta, adicione um ambiente por QR ou link de pareamento em uma rede que alcance o computador.

O Rafa Code pode coexistir com o aplicativo oficial. Cada um mantém sua própria sessão. Se você já instalou o Rafa Code 1.0.0, instale a atualização por cima, sem desinstalar.

## Código e compilação

O código do aplicativo fica em [apps/mobile/src](./overlay/apps/mobile/src), com os [módulos nativos](./overlay/apps/mobile/modules), [plugins](./overlay/apps/mobile/plugins) e [ajustes do cliente compartilhado](./overlay/packages/client-runtime). A pasta `overlay` mantém os caminhos do monorepo. Bibliotecas pré-compiladas, recursos e os demais pacotes compartilhados vêm da base original. [prepare.mjs](./prepare.mjs) baixa a revisão [3ba10f40](https://github.com/pingdotgg/t3code/commit/3ba10f40a5de3506f5f72996027c193ab01dee78) do monorepo e aplica os arquivos do mod. Assim é possível conferir cada mudança com `git diff` na cópia preparada.

No Windows, use Git, Node.js 26.15.1, pnpm 12.26.0, JDK do Android Studio e Android SDK com plataforma 37, Build Tools 37.0.0, NDK 27.1.12297006 e CMake 3.22.1. Configure `JAVA_HOME` e `ANDROID_HOME`. Escolha uma pasta nova e curta, em uma unidade com espaço livre e permissão de escrita.

```powershell
git clone https://github.com/RafaelADSdev/T3-code-mod-mobile.git
Set-Location T3-code-mod-mobile
node prepare.mjs D:\rc
.\build.ps1 -Source D:\rc
```

O script lê apenas os identificadores públicos de login e relay do arquivo `.env.example` da revisão original. Não é preciso incluir credenciais pessoais. Ele usa a variante `preview`, gera o projeto Android pelo Expo e executa `assembleRelease` para ARM64. [windows.gradle](./windows.gradle) encurta os caminhos temporários do CMake. O resultado fica em `D:\rc\apps\mobile\android\app\build\outputs\apk\release\app-release.apk`.

A compilação local usa a assinatura de teste gerada pelo Expo. As releases deste repositório são assinadas separadamente. O Android exige a mesma chave para atualizar um pacote instalado, então uma compilação local com outra chave não substitui a release.

### Gerar a variante de teste com assinatura v2

O [script de assinatura](./sign-v2.ps1) usa o Build Tools 35.0.0 para assinar e o 37.0.0 para verificar o certificado, os esquemas de assinatura e o alinhamento. Forneça uma cópia local do seu keystore fora do repositório e escolha um arquivo de saída novo. O assinador pede a senha no terminal. Para assinar com sua própria chave, informe a impressão digital SHA-256 do seu certificado como 64 caracteres hexadecimais, sem separadores.

```powershell
.\sign-v2.ps1 -InputApk D:\rc\apps\mobile\android\app\build\outputs\apk\release\app-release.apk -OutputApk .\teste-v2.apk -KeyStore $caminhoDaChave -KeyAlias $aliasDaChave -CertificateSha256 $sha256DoCertificado
```

O padrão do script é conferir o certificado público usado nesta release. A chave privada da release fica fora do repositório.

## Créditos e licença

O código do projeto de origem é distribuído sob a [licença MIT](./LICENSE), copyright © 2026 T3 Tools Inc. As marcas pertencem aos respectivos titulares. Consulte a [política de marca do projeto original](https://github.com/pingdotgg/t3code/blob/3ba10f40a5de3506f5f72996027c193ab01dee78/TRADEMARK.md).
