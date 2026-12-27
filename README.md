<img src="./icon.svg" width="76" alt="Ícone do Rafa Code">

# Rafa Code para Android

**Mod independente do [T3 Code Mobile](https://github.com/pingdotgg/t3code/tree/3ba10f40a5de3506f5f72996027c193ab01dee78/apps/mobile)**, com interface em português do Brasil e navegação inspirada no OpenCode. Este projeto é mantido pela comunidade e não tem vínculo, aprovação ou suporte da T3 Tools, Inc.

[**Baixar Rafa Code 1.3.0 para Android ARM64 · 53,14 MB**](https://github.com/RafaelADSdev/T3-code-mod-mobile/releases/download/v1.3.0/Rafa-Code-1.3.0-arm64-v8a.apk) · [Notas da versão e SHA-256](https://github.com/RafaelADSdev/T3-code-mod-mobile/releases/latest)

## Temas da versão 1.3.0

<p>
  <img src="./docs/11-tema-cafe.png" alt="Café claro selecionado na galeria" width="31%">
  <img src="./docs/12-tema-arpoador.png" alt="Arpoador escuro com fundo azul e destaque turquesa" width="31%">
  <img src="./docs/13-tema-amoled.png" alt="AMOLED no modo escuro, com fundo preto" width="31%">
</p>

Prévias da galeria em React Native Web, renderizadas com os componentes do aplicativo. A aparência de fontes e controles pode variar no Android.

O Rafa Code tem **30 temas com versões clara e escura**. As cores estão incluídas no APK. O Material You também fica disponível nos aparelhos compatíveis.

1. Abra **Configurações → Aparência**. Em **Temas**, toque no cartão **Claro** ou **Escuro**.
2. Escolha uma coleção ou busque pelo nome. A busca aceita `acai`, `ipe` e `cafe` sem acentos.
3. Toque em uma miniatura para ver a galeria e a amostra de código nas novas cores. Feche no **X** ou volte para descartar.
4. Toque em **Aplicar** para alterar o modo escolhido ou em **Usar nos dois** para combinar as duas versões da mesma paleta.

Em **Esquema de cores**, escolha **Sistema** para acompanhar o celular. Experimente Café de dia e Arpoador à noite. Para usar fundo preto puro, abra **Escuro → OpenCode → AMOLED**, toque em **Aplicar** e deixe o esquema em **Escuro**, ou em **Sistema** quando o celular estiver no modo escuro.

### Coleções

- **Rafa Code** inclui Arpoador, Ipê, Açaí e Café.
- **OpenCode** reúne 20 adaptações do [catálogo original](https://github.com/anomalyco/opencode/tree/aafc004f1801e1e5c459665783f8ae791ce2b8bf/packages/ui/src/theme/themes). A coleção inclui OpenCode, AMOLED, Tokyo Night, Catppuccin, Dracula, GitHub, Nord, Gruvbox, Rosé Pine, Everforest, Kanagawa, Synthwave '84, One Dark, Matrix, Vercel, Night Owl, Solarized, Monokai, Aura e Carbonfox. Veja os [créditos e a licença](./NOTICE-OpenCode.md).
- **T3** mantém os seis temas anteriores e o Material You quando disponível. As escolhas salvas antes da atualização continuam válidas.

Os destaques da navegação, os balões, o realce de código, o terminal e as linhas adicionadas ou removidas nas revisões acompanham a paleta. O app calcula as cores de cada combinação na primeira utilização e as reaproveita durante a sessão.

## Outras telas

<p>
  <img src="./docs/01-conversas.png" alt="Lista de conversas" width="30%">
  <img src="./docs/10-menu-escuro.png" alt="Menu lateral em modo escuro" width="30%">
  <img src="./docs/02-nova-sessao.png" alt="Seleção de projeto" width="30%">
</p>

Prévias da interface anterior, renderizadas com React Native Web e dados de exemplo. [Ver ajustes](./docs/08-ajustes-escuro.png) · [Ver uso](./docs/05-uso.png)

## Conversas e animações da versão 1.2.0

- Quando o agente começa um trabalho, a conversa desce para **Em andamento** com um indicador azul e o tempo de execução. Ela volta para a lista principal quando o agente termina ou precisa da sua resposta. Conversas fixadas e grupos mantêm suas posições.
- Em listas curtas, **Em andamento**, **Adiadas** e **Concluídas** ficam na parte inferior, acima dos controles. Conforme a lista cresce, o espaço entre as seções diminui até desaparecer.
- A seção **Em andamento** abre por padrão no Android. Toque no título para recolher ou reabrir. O aplicativo lembra sua escolha.
- As setas acompanham a abertura das seções, dos grupos e das pastas. O botão **Nova sessão** responde ao toque, e as animações respeitam a opção de reduzir movimento do sistema.
- A rolagem reaproveita temporizadores e a lista mantém os mesmos observadores de tamanho entre atualizações. O indicador de execução pausa quando a tela fica inativa.

## Interface e navegação

- A lista mostra ícones dos projetos, títulos em até duas linhas, horários e provedores.
- Uma barra inferior reúne os atalhos de navegação. O lápis à direita inicia uma conversa.
- O menu lateral permite abrir outras conversas sem sair do rascunho.
- A nova sessão oferece atalhos para os projetos. O seletor de ambiente aparece quando há várias opções ou a conexão está offline.
- As telas de uso e ajustes seguem a mesma paleta nos temas claro e escuro.

## Instalação e conexão

1. Baixe [`Rafa-Code-1.3.0-arm64-v8a.apk`](https://github.com/RafaelADSdev/T3-code-mod-mobile/releases/download/v1.3.0/Rafa-Code-1.3.0-arm64-v8a.apk). Se já usa o Rafa Code 1.2.0 ou 1.1.0 com assinatura v2, instale por cima. O Android conserva os dados do aplicativo ao atualizar. Você pode manter o T3 Code oficial instalado.
2. Abra o APK pelo gerenciador de arquivos. Se o Android pedir, autorize essa origem para a instalação e remova a permissão depois. Mantenha o Play Protect ativado.
3. Em **Configurações → Conta T3**, digite o e-mail da sua conta T3 e toque em **Continuar**. Se a tela de login aparecer ao abrir o app, use esse mesmo campo. Faça a verificação solicitada pelo Clerk dentro do app.
4. Em **Ambientes**, escolha o computador e o projeto. Toque no lápis para iniciar uma sessão.

**Usa a conta Google?** Digite o mesmo endereço de e-mail no formulário. O botão do Google tenta retornar para `clerk://dev.rafaelads.rafacode.callback`, endereço que o serviço de autenticação do T3 não autorizou. O login pelo campo de e-mail foi confirmado no POCO X7 Pro.

O Rafa Code mantém uma sessão separada do aplicativo oficial. Se a atualização mantiver a conta conectada, não é preciso entrar de novo.

### Usar fora de casa com T3 Connect

Deixe o computador ligado, conectado à internet e com o T3 em execução. Confira **Settings → Sharing & access → T3 Connect** no computador. Os dois dispositivos precisam usar a mesma conta. Se o host exigir aprovação, autorize o celular em um dispositivo já vinculado. [Guia do T3 Connect](https://github.com/pingdotgg/t3code/blob/3ba10f40a5de3506f5f72996027c193ab01dee78/docs/user/remote-access.md)

Também é possível adicionar um ambiente por QR ou link de pareamento em uma rede que alcance o computador.

### Conferir o download

O APK tem assinaturas v1 e v2 com o mesmo certificado das versões 1.1.0 e 1.2.0. O identificador continua sendo `dev.rafaelads.rafacode` e o código de versão é `4`. A [release 1.3.0](https://github.com/RafaelADSdev/T3-code-mod-mobile/releases/tag/v1.3.0) inclui o APK e o arquivo [SHA256SUMS.txt](https://github.com/RafaelADSdev/T3-code-mod-mobile/releases/download/v1.3.0/SHA256SUMS.txt) para conferir o download.

```text
330a49b8cee605afbe99975f7cfa33b74c112f218546adfeced00ff5d15e312c  Rafa-Code-1.3.0-arm64-v8a.apk
```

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

### Gerar a variante com assinatura v2

O [script de assinatura](./sign-v2.ps1) usa o Build Tools 35.0.0 para assinar e o 37.0.0 para verificar o certificado, os esquemas de assinatura e o alinhamento. Forneça uma cópia local do seu keystore fora do repositório e escolha um arquivo de saída novo. O assinador pede a senha no terminal. Para assinar com sua própria chave, informe a impressão digital SHA-256 do seu certificado como 64 caracteres hexadecimais, sem separadores.

```powershell
.\sign-v2.ps1 -InputApk D:\rc\apps\mobile\android\app\build\outputs\apk\release\app-release.apk -OutputApk .\teste-v2.apk -KeyStore $caminhoDaChave -KeyAlias $aliasDaChave -CertificateSha256 $sha256DoCertificado
```

O padrão do script é conferir o certificado público usado nesta release. A chave privada da release fica fora do repositório.

## Créditos e licença

O código do projeto de origem é distribuído sob a [licença MIT](./LICENSE), copyright © 2026 T3 Tools Inc. As marcas pertencem aos respectivos titulares. Consulte a [política de marca do projeto original](https://github.com/pingdotgg/t3code/blob/3ba10f40a5de3506f5f72996027c193ab01dee78/TRADEMARK.md).
