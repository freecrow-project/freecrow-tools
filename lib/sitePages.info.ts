import type { DocData, InfoKey } from "./docs";

export const INFO_PAGES: Record<InfoKey, Record<"en" | "es", DocData>> = {
  about: {
    en: { nav:'About', title:'About', lead:'FreeCrow is a set of free tools for working with audio, video and text. They run inside your browser.', secs:[
      ['What we do', ['We build small tools that each do one job: transcribe, add subtitles, convert, cut or compress. Every tool processes files on your device, and none of them asks for an account.']],
      ['Who is behind it', ['FreeCrow is an independent project run by one person, Hugo Senger, who builds and maintains it from Paracuellos de Jarama (Madrid).']],
      ['How it’s funded', ['With the ads shown on the page. We don’t sell data and there are no paid plans.']],
      ['How we work', ['The rules we build FreeCrow by are written down in one place.', ['link','Read our principles','prin']]],
      ['Get in touch', ['For any question, write to help@freecrow.com.', ['link','Contact','contact']]],
    ]},
    es: { nav:'Quiénes somos', title:'Quiénes somos', lead:'FreeCrow es un conjunto de herramientas gratuitas para trabajar con audio, vídeo y texto. Funcionan dentro de tu navegador.', secs:[
      ['Qué hacemos', ['Hacemos herramientas pequeñas que resuelven una tarea cada una: transcribir, subtitular, convertir, cortar o comprimir. Todas procesan los archivos en tu equipo y ninguna pide cuenta.']],
      ['Quién está detrás', ['FreeCrow es un proyecto independiente de una sola persona, Hugo Senger, que lo desarrolla y lo mantiene desde Paracuellos de Jarama (Madrid).']],
      ['Cómo se financia', ['Con los anuncios que se muestran en la página. No vendemos datos y no hay planes de pago.']],
      ['Cómo trabajamos', ['Las reglas con las que construimos FreeCrow están escritas en un solo sitio.', ['link','Leer nuestros principios','prin']]],
      ['Contacto', ['Para cualquier consulta, escribe a help@freecrow.com.', ['link','Contacto','contact']]],
    ]},
  },
  contact: {
    en: { nav:'Contact', title:'Contact', lead:'Write to us at help@freecrow.com. We reply within a few working days; privacy requests within 30 days at most, as the GDPR requires.', secs:[
      ['Email', [['kv',[['General enquiries','help@freecrow.com'],['Privacy and GDPR rights','privacy@freecrow.com'],['Legal notice and copyright','legal@freecrow.com'],['Reports of misuse','abuse@freecrow.com'],['Security reports','security@freecrow.com'],['Report a bug','bugs@freecrow.com'],['Bugs in the code','Write to bugs@freecrow.com.']]], 'Every inbox is read directly by the owner.']],
      ['Before you write', [['ul',[
        'If a file doesn’t work, tell us which tool, which browser and which file format you used.',
        'Don’t attach private files. If we need an example, use one with no personal information in it.',
        'For questions about how your data is handled, see the privacy policy first.']]]],
      ['Who is responsible', [['kv',[['Owner','Hugo Senger'],['Postal address','Paracuellos de Jarama, 28860 Madrid, Spain']]]]],
    ]},
    es: { nav:'Contacto', title:'Contacto', lead:'Escríbenos a help@freecrow.com. Respondemos en unos días laborables; las solicitudes de privacidad, en un máximo de 30 días, como marca el RGPD.', secs:[
      ['Correo', [['kv',[['Contacto general','help@freecrow.com'],['Privacidad y derechos RGPD','privacy@freecrow.com'],['Aviso legal y derechos de autor','legal@freecrow.com'],['Denuncias de uso indebido','abuse@freecrow.com'],['Avisos de seguridad','security@freecrow.com'],['Informar de un error','bugs@freecrow.com'],['Fallos en el código','Escribe a bugs@freecrow.com.']]], 'Todos los buzones los atiende directamente el titular.']],
      ['Antes de escribir', [['ul',[
        'Si un archivo no funciona, dinos qué herramienta, qué navegador y qué formato de archivo usaste.',
        'No adjuntes archivos privados. Si necesitamos un ejemplo, usa uno que no contenga información personal.',
        'Para dudas sobre cómo se tratan tus datos, consulta antes la política de privacidad.']]]],
      ['Responsable', [['kv',[['Titular','Hugo Senger'],['Dirección postal','Paracuellos de Jarama, 28860 Madrid, España']]]]],
    ]},
  },
  source: {
    en: { nav:'Source code', title:'Source code', lead:'We publish the technical code of every tool: the part that reads your files, processes them and produces the result. Anyone can audit it and check that nothing leaves your device.', secs:[
      ['Where to find it', [['kv',[['Repository','<https://github.com/freecrow-project/freecrow-tools|github.com/freecrow-project/freecrow-tools>'],['Report a bug','bugs@freecrow.com'],['License','GNU AGPL-3.0, for the technical code only. The design, the brand and the crows remain all rights reserved.'],['Issues','Bugs are reported to bugs@freecrow.com; the public GitHub tracker will open later.'],['Security reports','security@freecrow.com']]]]],
      ['What is published', ['All the code that touches your files: reading, decoding, transcription, conversion and export, plus the network policy that limits which requests the page can make.']],
      ['What is not published', ['The visual code and the brand material are not part of the open-source release. All rights to them are reserved:', ['ul',[
        'The interface: the site’s components, styles and layout.',
        'The FreeCrow brand: name, logo and favicon.',
        'The illustrations, including the crows, and all other images.']],
        'None of these parts processes your files, so you don’t need them to verify what happens to your data.']],
      ['Public modules by tool', ['Each tool is split into technical modules. These are the ones in the repository:',
        ['h3','Shared by all tools'], ['mods',[
          ['core/file-reader','Reads the file from your disk with the File API. Makes no network requests.'],
          ['core/media-decode','Decodes audio and video in the browser with FFmpeg compiled to WebAssembly.'],
          ['core/workers','Runs heavy work in Web Workers so the page stays responsive.'],
          ['core/export','Writes the result files (TXT, SRT, VTT, MP3…) on your device.'],
          ['core/network-policy','The Content Security Policy: the complete list of servers the page is allowed to contact.']]],
        ['h3','Transcriber'], ['mods',[
          ['transcribe/model-loader','Downloads the Whisper model once and stores it in the browser cache.'],
          ['transcribe/whisper-runner','Runs Whisper on your CPU or GPU through WebAssembly or WebGPU.'],
          ['transcribe/segmenter','Splits long recordings into chunks and joins the text back together.'],
          ['transcribe/timestamps','Aligns each line of text with its time in the recording.']]],
        ['h3','Subtitles'], ['mods',[
          ['subtitles/captioner','Turns transcript segments into subtitle lines with start and end times.'],
          ['subtitles/formats','Writes SRT and VTT files.']]],
        ['h3','Video to MP3'], ['mods',[
          ['video-to-mp3/extract','Takes the audio track out of the video.'],
          ['video-to-mp3/mp3-encoder','Encodes the audio as MP3 at the bitrate you choose.']]],
        ['h3','Audio converter'], ['mods',[
          ['audio-converter/transcode','Converts between WAV, MP3, M4A, FLAC and OGG.']]],
        ['h3','Audio cutter'], ['mods',[
          ['audio-cutter/trim','Cuts the audio between two points in time.'],
          ['audio-cutter/waveform','Calculates the waveform data used to pick those points.']]],
        ['h3','Video compressor'], ['mods',[
          ['video-compressor/encode','Re-encodes the video to a target size or quality.'],
          ['video-compressor/estimate','Estimates the output size before compressing.']]],
        'Modules for tools that are still in development are published when the tool becomes available.']],
      ['License', [
        'The technical code is published under the GNU AGPL-3.0 license.',
        'Anyone who offers this code as a web service must publish their own code under the same license.',
        'The license does not cover the FreeCrow name, the logo, the illustrations, the images or the interface design.',
        'Whisper, the speech model, belongs to OpenAI and is released under the MIT license. Other dependencies keep their own licenses, which are listed in the repository.']],
      ['How to check it', [['ul',[
        'Read the modules of the tool you use.',
        'Open your browser’s Network tab while a file is processed: none of the requests carries your file.',
        'Compare core/network-policy with the requests you see.',
        'If something doesn’t add up, write to help@freecrow.com.',
        'If you find a security flaw, write to security@freecrow.com before making it public.']]]],
    ]},
    es: { nav:'Código fuente', title:'Código fuente', lead:'Publicamos el código técnico de cada herramienta: la parte que lee tus archivos, los procesa y genera el resultado. Cualquiera puede auditarlo y comprobar que nada sale de tu equipo.', secs:[
      ['Dónde está', [['kv',[['Repositorio','<https://github.com/freecrow-project/freecrow-tools|github.com/freecrow-project/freecrow-tools>'],['Informar de un error','bugs@freecrow.com'],['Licencia','GNU AGPL-3.0, solo para el código técnico. El diseño, la marca y los cuervos siguen con todos los derechos reservados.'],['Incidencias','Los errores se reportan por bugs@freecrow.com; el rastreador público de GitHub se abrirá más adelante.'],['Avisos de seguridad','security@freecrow.com']]]]],
      ['Qué se publica', ['Todo el código que toca tus archivos: lectura, decodificación, transcripción, conversión y exportación, además de la política de red que limita qué peticiones puede hacer la página.']],
      ['Qué no se publica', ['El código visual y el material de marca no forman parte del código abierto. Sobre ellos se reservan todos los derechos:', ['ul',[
        'La interfaz: componentes, estilos y maquetación de la web.',
        'La marca FreeCrow: nombre, logotipo y favicon.',
        'Las ilustraciones, incluidos los cuervos, y el resto de imágenes.']],
        'Ninguna de estas partes procesa tus archivos, así que no hacen falta para verificar qué ocurre con tus datos.']],
      ['Módulos públicos por herramienta', ['Cada herramienta se divide en módulos técnicos. Estos son los que están en el repositorio:',
        ['h3','Comunes a todas las herramientas'], ['mods',[
          ['core/file-reader','Lee el archivo de tu disco con la File API. No hace ninguna petición de red.'],
          ['core/media-decode','Decodifica audio y vídeo en el navegador con FFmpeg compilado a WebAssembly.'],
          ['core/workers','Ejecuta el trabajo pesado en Web Workers para que la página no se bloquee.'],
          ['core/export','Genera los archivos de resultado (TXT, SRT, VTT, MP3…) en tu equipo.'],
          ['core/network-policy','La política de seguridad de contenido: la lista completa de servidores con los que la página puede comunicarse.']]],
        ['h3','Transcriptor'], ['mods',[
          ['transcribe/model-loader','Descarga el modelo Whisper una vez y lo guarda en la caché del navegador.'],
          ['transcribe/whisper-runner','Ejecuta Whisper en tu CPU o GPU mediante WebAssembly o WebGPU.'],
          ['transcribe/segmenter','Divide las grabaciones largas en fragmentos y vuelve a unir el texto.'],
          ['transcribe/timestamps','Asocia cada línea de texto con su momento en la grabación.']]],
        ['h3','Subtítulos'], ['mods',[
          ['subtitles/captioner','Convierte los fragmentos de la transcripción en líneas de subtítulo con hora de inicio y fin.'],
          ['subtitles/formats','Genera archivos SRT y VTT.']]],
        ['h3','Vídeo a MP3'], ['mods',[
          ['video-to-mp3/extract','Separa la pista de audio del vídeo.'],
          ['video-to-mp3/mp3-encoder','Codifica el audio en MP3 con la calidad que elijas.']]],
        ['h3','Conversor de audio'], ['mods',[
          ['audio-converter/transcode','Convierte entre WAV, MP3, M4A, FLAC y OGG.']]],
        ['h3','Cortar audio'], ['mods',[
          ['audio-cutter/trim','Corta el audio entre dos momentos.'],
          ['audio-cutter/waveform','Calcula los datos de la forma de onda que sirven para elegir esos momentos.']]],
        ['h3','Compresor de vídeo'], ['mods',[
          ['video-compressor/encode','Vuelve a codificar el vídeo con un tamaño o una calidad objetivo.'],
          ['video-compressor/estimate','Calcula el tamaño aproximado del resultado antes de comprimir.']]],
        'Los módulos de las herramientas que siguen en desarrollo se publican cuando la herramienta está disponible.']],
      ['Licencia', [
        'El código técnico se publica con la licencia GNU AGPL-3.0.',
        'Quien ofrezca este código como servicio web debe publicar su código con la misma licencia.',
        'La licencia no cubre el nombre FreeCrow, el logotipo, las ilustraciones, las imágenes ni el diseño de la interfaz.',
        'Whisper, el modelo de voz, es de OpenAI y tiene licencia MIT. Las demás dependencias mantienen sus propias licencias, que se indican en el repositorio.']],
      ['Cómo comprobarlo', [['ul',[
        'Lee los módulos de la herramienta que uses.',
        'Abre la pestaña Red del navegador mientras se procesa un archivo: ninguna petición lleva tu archivo.',
        'Compara core/network-policy con las peticiones que ves.',
        'Si algo no cuadra, escríbenos a help@freecrow.com.',
        'Si encuentras un fallo de seguridad, escríbenos a security@freecrow.com antes de hacerlo público.']]]],
    ]},
  },
  privacy: {
    en: { nav:'Privacy', title:'Privacy policy', updated:true, lead:'This policy explains what data is processed when you use FreeCrow. The most important part: the files you process never leave your device.', secs:[
      ['Who is responsible', [['kv',[['Owner','Hugo Senger'],['Address','Paracuellos de Jarama, 28860 Madrid, Spain'],['Email','privacy@freecrow.com']]]]],
      ['Your files', [
        'The videos, audio and text you use in the tools are read and processed inside your browser. They are not uploaded to our servers or anyone else’s, and we have no access to them. When you close the tab, they remain only on your device.',
        'The speech model downloaded by the Transcriber is stored in your browser’s cache so it doesn’t have to be downloaded again. You can delete it from your browser settings.']],
      ['Data that is processed', [['ul',[
        'Technical connection data (IP address, browser, operating system) that any web server receives when it serves a page. Retention period: 30 days.',
        'Preferences stored in your browser: language, light or dark mode, and the tools you used recently. They stay on your device.',
        'Data processed by the ad network to show ads, explained on the Cookies and ads page.',
        'Messages you send us by email, which we use only to reply.']]]],
      ['Ads', [
        'FreeCrow is funded by ads from Google AdSense. To show them, the page loads code from that network, which may use cookies and identifiers to measure ads and, only if you agree, to personalise them.',
        'Ads are shown in isolated frames and never receive your files or the results of the tools.',
        'Consent is requested beforehand through a Google-certified consent management platform (CMP), Funding Choices. Personalised ads are only shown if you accept them; otherwise you see non-personalised ads. You can change your choice at any time.',
        ['link','Cookies and ads','cookies']]],
      ['Legal basis and transfers', ['Ads and non-essential cookies are used only with your consent. Technical logs are processed on the basis of legitimate interest, to keep the site secure and prevent abuse.', 'Google may process data outside the European Economic Area. Those transfers rely on the European Commission’s standard contractual clauses and the EU-U.S. Data Privacy Framework.']],
      ['Your rights', ['You can request access to, correction, deletion, restriction or portability of your data, or object to its processing, by writing to privacy@freecrow.com. You can also lodge a complaint with the Spanish Data Protection Agency (Agencia Española de Protección de Datos, aepd.es).']],
      ['Changes', ['If we change this policy, we’ll update the date at the top of this page and explain what changed.']],
    ]},
    es: { nav:'Privacidad', title:'Política de privacidad', updated:true, lead:'Esta política explica qué datos se tratan cuando usas FreeCrow. Lo más importante: los archivos que procesas no salen de tu equipo.', secs:[
      ['Responsable', [['kv',[['Titular','Hugo Senger'],['Dirección','Paracuellos de Jarama, 28860 Madrid, España'],['Correo','privacy@freecrow.com']]]]],
      ['Tus archivos', [
        'Los vídeos, audios y textos que usas en las herramientas se leen y se procesan dentro de tu navegador. No se suben a nuestros servidores ni a los de terceros, y no tenemos acceso a ellos. Al cerrar la pestaña, solo quedan en tu equipo.',
        'El modelo de voz que descarga el Transcriptor se guarda en la caché del navegador para no volver a descargarlo. Puedes borrarlo desde los ajustes del navegador.']],
      ['Datos que se tratan', [['ul',[
        'Datos técnicos de la conexión (dirección IP, navegador, sistema operativo) que cualquier servidor web recibe al servir una página. Plazo de conservación: 30 días.',
        'Preferencias guardadas en tu navegador: idioma, modo claro u oscuro y herramientas usadas recientemente. No salen de tu equipo.',
        'Datos que trata la red publicitaria para mostrar anuncios, explicados en la página de Cookies y anuncios.',
        'Los mensajes que nos envíes por correo, que usamos solo para responderte.']]]],
      ['Anuncios', [
        'FreeCrow se financia con anuncios de Google AdSense. Para mostrarlos, la página carga código de esa red, que puede usar cookies e identificadores para medir los anuncios y, solo si lo aceptas, para personalizarlos.',
        'Los anuncios se muestran en marcos aislados y nunca reciben tus archivos ni los resultados de las herramientas.',
        'El consentimiento se pide antes, mediante una plataforma de gestión del consentimiento (CMP) certificada por Google: Funding Choices. Los anuncios personalizados solo se muestran si los aceptas; si no, se muestran anuncios no personalizados. Puedes cambiar tu decisión en cualquier momento.',
        ['link','Cookies y anuncios','cookies']]],
      ['Base legal y transferencias', ['Los anuncios y las cookies no esenciales se usan solo con tu consentimiento. Los registros técnicos se tratan por interés legítimo, para mantener la seguridad del sitio y prevenir abusos.', 'Google puede tratar datos fuera del Espacio Económico Europeo. Esas transferencias se amparan en las cláusulas contractuales tipo de la Comisión Europea y en el Marco de Privacidad de Datos UE-EE. UU.']],
      ['Tus derechos', ['Puedes solicitar el acceso, la rectificación, la supresión, la limitación o la portabilidad de tus datos, u oponerte a su tratamiento, escribiendo a privacy@freecrow.com. También puedes presentar una reclamación ante la Agencia Española de Protección de Datos (aepd.es).']],
      ['Cambios', ['Si cambiamos esta política, actualizaremos la fecha de arriba y explicaremos qué ha cambiado.']],
    ]},
  },
  cookies: {
    en: { nav:'Cookies and ads', title:'Cookies and ads', updated:true, lead:'What is stored in your browser, and what is loaded from third parties to show ads. No cookie and no ad has access to the files you process.', secs:[
      ['What we store', ['These items are needed for the site to work as expected. They are not used for advertising.', ['mods',[
        ['fc-history','Local storage. The tools you used recently, for the “Recent” list. Stays until you delete it.'],
        ['Funding Choices','Cookies from Google’s consent platform. They store your choice about advertising cookies so we don’t ask again on every visit.'],
        ['Speech model','Browser cache. The Whisper model, so it isn’t downloaded every time.']]]]],
      ['What the ads load', ['To show ads, the page loads code from Google AdSense from its own servers. That code may:', ['ul',[
        'Read and set the network’s own cookies and identifiers.',
        'Collect technical data such as your IP address, device type and the page you are visiting.',
        'If you agree, use that data to show you personalised ads.']],
        'Without your consent, only non-personalised ads are shown. They are based on context, such as the page you’re on or your approximate location, not on your history. Google may still use cookies or identifiers to limit how often an ad is shown, for aggregated measurement and to prevent fraud.',
        'Ads load in isolated frames. They never receive your files or the results of the tools.']],
      ['Your choice', ['On your first visit, the consent platform (CMP) asks whether you accept personalised ads and their cookies. If you accept, you see personalised ads; if not, non-personalised ones. Saying no is as easy as saying yes, and the tools work the same either way.', 'You can change your choice here at any time:', ['consent']]],
      ['Third parties', [['kv',[['Ad network','Google AdSense'],['Its privacy policy','policies.google.com/privacy'],['Consent platform','Funding Choices, certified by Google']]]]],
      ['Delete everything', ['From your browser settings you can delete the cookies and site data for FreeCrow, including the saved speech model.', 'For any question about cookies or ads, write to privacy@freecrow.com.']],
    ]},
    es: { nav:'Cookies y anuncios', title:'Cookies y anuncios', updated:true, lead:'Qué se guarda en tu navegador y qué se carga de terceros para mostrar anuncios. Ninguna cookie ni ningún anuncio tiene acceso a los archivos que procesas.', secs:[
      ['Lo que guardamos', ['Estos elementos son necesarios para que la web funcione como esperas. No se usan para publicidad.', ['mods',[
        ['fc-history','Almacenamiento local. Las herramientas que has usado hace poco, para la lista «Recientes». Se mantiene hasta que lo borres.'],
        ['Funding Choices','Cookies de la plataforma de consentimiento de Google. Guardan tu decisión sobre las cookies publicitarias para no volver a preguntarte en cada visita.'],
        ['Modelo de voz','Caché del navegador. El modelo Whisper, para no descargarlo cada vez.']]]]],
      ['Lo que cargan los anuncios', ['Para mostrar anuncios, la página carga código de Google AdSense desde sus propios servidores. Ese código puede:', ['ul',[
        'Leer y guardar cookies e identificadores propios de la red.',
        'Recoger datos técnicos como tu dirección IP, el tipo de dispositivo y la página que visitas.',
        'Si lo aceptas, usar esos datos para mostrarte anuncios personalizados.']],
        'Sin tu consentimiento solo se muestran anuncios no personalizados. Se basan en el contexto, como la página que visitas o tu ubicación aproximada, y no en tu historial. Google puede seguir usando cookies o identificadores para limitar la frecuencia de los anuncios, medirlos de forma agregada y prevenir el fraude.',
        'Los anuncios se cargan en marcos aislados. Nunca reciben tus archivos ni los resultados de las herramientas.']],
      ['Tu decisión', ['En tu primera visita, la plataforma de consentimiento (CMP) te pregunta si aceptas los anuncios personalizados y sus cookies. Si aceptas, verás anuncios personalizados; si no, anuncios no personalizados. Decir que no es igual de fácil que decir que sí, y las herramientas funcionan igual en los dos casos.', 'Puedes cambiar tu decisión aquí cuando quieras:', ['consent']]],
      ['Terceros', [['kv',[['Red publicitaria','Google AdSense'],['Su política de privacidad','policies.google.com/privacy'],['Plataforma de consentimiento','Funding Choices, certificada por Google']]]]],
      ['Borrarlo todo', ['Desde los ajustes del navegador puedes borrar las cookies y los datos de FreeCrow, incluido el modelo de voz guardado.', 'Para cualquier duda sobre cookies o anuncios, escribe a privacy@freecrow.com.']],
    ]},
  },
  terms: {
    en: { nav:'Terms of use', title:'Terms of use', updated:true, lead:'These terms govern the use of FreeCrow. They are short on purpose.', secs:[
      ['The service', ['FreeCrow offers free tools that process files in your browser. No sign-up is needed.']],
      ['Your files and content', ['Your files and the results you get are yours. We don’t receive them and claim no rights over them.', 'You are responsible for having the right to use the files you process.']],
      ['Acceptable use', [['ul',[
        'Don’t try to interfere with how the site works or use it to attack others.',
        'Don’t use the tools for anything illegal.']]]],
      ['No guarantees', ['The tools are provided as they are. We work to make them reliable, but they can contain errors; an automatic transcript, for example, may not be exact. Check the result before relying on it for anything important.']],
      ['Intellectual property', ['The technical code of the tools is published under the GNU AGPL-3.0 license at github.com/freecrow-project/freecrow-tools.', ['link','Source code','source'], 'The FreeCrow name, the logo, the illustrations, the images and the interface design belong to Hugo Senger. All rights reserved.', 'For legal notices or copyright matters, write to legal@freecrow.com.']],
      ['Ads', ['The site shows Google AdSense ads. Personalised ads are shown only if you give your consent first through the consent platform (CMP); otherwise you see non-personalised ads. We are not responsible for the products or services advertised.']],
      ['Changes', ['If we change these terms, we’ll update the date at the top and say so on this page.']],
      ['Governing law', ['These terms are governed by Spanish law. Any dispute will be handled by the courts of Madrid, unless consumer protection law provides for a different jurisdiction.']],
    ]},
    es: { nav:'Términos de uso', title:'Términos de uso', updated:true, lead:'Estas condiciones regulan el uso de FreeCrow. Son cortas a propósito.', secs:[
      ['El servicio', ['FreeCrow ofrece herramientas gratuitas que procesan archivos en tu navegador. No hace falta registrarse.']],
      ['Tus archivos y tu contenido', ['Tus archivos y los resultados que obtienes son tuyos. No los recibimos ni reclamamos ningún derecho sobre ellos.', 'Eres responsable de tener derecho a usar los archivos que procesas.']],
      ['Uso aceptable', [['ul',[
        'No intentes alterar el funcionamiento del sitio ni usarlo para atacar a terceros.',
        'No uses las herramientas para actividades ilegales.']]]],
      ['Sin garantías', ['Las herramientas se ofrecen tal cual. Trabajamos para que funcionen bien, pero pueden tener errores; por ejemplo, una transcripción automática puede no ser exacta. Revisa el resultado antes de usarlo para algo importante.']],
      ['Propiedad intelectual', ['El código técnico de las herramientas se publica con la licencia GNU AGPL-3.0 en github.com/freecrow-project/freecrow-tools.', ['link','Código fuente','source'], 'El nombre FreeCrow, el logotipo, las ilustraciones, las imágenes y el diseño de la interfaz pertenecen a Hugo Senger. Todos los derechos reservados.', 'Para avisos legales o sobre derechos de autor, escribe a legal@freecrow.com.']],
      ['Anuncios', ['La web muestra anuncios de Google AdSense. Los anuncios personalizados solo se muestran si das tu consentimiento antes a través de la plataforma de consentimiento (CMP); si no, verás anuncios no personalizados. No somos responsables de los productos o servicios anunciados.']],
      ['Cambios', ['Si cambiamos estas condiciones, actualizaremos la fecha de arriba y lo indicaremos en esta página.']],
      ['Ley aplicable', ['Estas condiciones se rigen por la legislación española. Cualquier conflicto se resolverá ante los tribunales de Madrid, salvo que la normativa de consumidores establezca otro fuero.']],
    ]},
  },
  legal: {
    en: { nav:'Legal notice', title:'Legal notice', updated:true, lead:'Identification details of the owner of this website.', secs:[
      ['Owner', [['kv',[['Owner','Hugo Senger (private individual)'],['Tax ID','{Pending registration}'],['Address','Paracuellos de Jarama, 28860 Madrid, Spain'],['Email','legal@freecrow.com']]], 'The owner’s details will be updated once the activity becomes professional.']],
      ['Purpose', ['This site offers free tools for processing audio, video and text files in the user’s browser.']],
      ['Intellectual and industrial property', ['The technical code of the tools is published under the GNU AGPL-3.0 license at github.com/freecrow-project/freecrow-tools. The FreeCrow name, the logo, the illustrations, the images and the interface design belong to Hugo Senger. All rights reserved.', 'For copyright notices, write to legal@freecrow.com.']],
      ['Terms and privacy', ['Use of this site is governed by the terms of use, the privacy policy and the cookies and ads page.', ['link','Terms of use','terms'], ['link','Privacy policy','privacy'], ['link','Cookies and ads','cookies']]],
    ]},
    es: { nav:'Aviso legal', title:'Aviso legal', updated:true, lead:'Datos identificativos del titular de este sitio web.', secs:[
      ['Titular', [['kv',[['Titular','Hugo Senger (persona física)'],['NIF','{Pendiente de alta}'],['Domicilio','Paracuellos de Jarama, 28860 Madrid, España'],['Correo','legal@freecrow.com']]], 'Los datos del titular se actualizarán cuando la actividad pase a ser profesional.']],
      ['Objeto', ['Este sitio ofrece herramientas gratuitas para procesar archivos de audio, vídeo y texto en el navegador del usuario.']],
      ['Propiedad intelectual e industrial', ['El código técnico de las herramientas se publica con la licencia GNU AGPL-3.0 en github.com/freecrow-project/freecrow-tools. El nombre FreeCrow, el logotipo, las ilustraciones, las imágenes y el diseño de la interfaz pertenecen a Hugo Senger. Todos los derechos reservados.', 'Para avisos sobre derechos de autor, escribe a legal@freecrow.com.']],
      ['Condiciones y privacidad', ['El uso de este sitio se rige por los términos de uso, la política de privacidad y la página de cookies y anuncios.', ['link','Términos de uso','terms'], ['link','Política de privacidad','privacy'], ['link','Cookies y anuncios','cookies']]],
    ]},
  },
};

