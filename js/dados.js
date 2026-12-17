/* ============================================================
   DECORIL · dados da escolinha
   Tudo o que muda (horários, contato, Pix, fotos) fica aqui.
   Itens marcados CONFIRMAR saíram de dedução ou são exemplo:
   ver PENDENCIAS.md antes de publicar para os pais.
   ============================================================ */
window.DC = {
  nome: "Decoril",
  nomeCompleto: "Decoril IACS",
  instagram: "decoriliacs",
  fundacao: 2024,
  bairro: "Ceilândia Sul",
  cidade: "Ceilândia · DF",
  slogan: "Formação de atletas com disciplina e paixão.",
  gritos: [
    "Pra cima, Decoril!",
    "Juntos somos mais fortes",
    "Mais que futebol, uma família",
    "Decoril meu amor",
    "Matrículas abertas"
  ],
  idadeMin: 6,
  idadeMax: 15,

  /* Contato. Sem número, os botões copiam a mensagem e abrem o Direct. */
  whatsapp: "", // CONFIRMAR: só dígitos com DDI, ex. "5561999999999"

  /* Números do Instagram (dez/2026) */
  seguidores: 2428,
  posts: 631,

  /* Onde treinam: alfinete do link da bio. CONFIRMAR o nome do campo. */
  local: {
    nome: "Campo sintético da QNM 31",          // CONFIRMAR
    referencia: "ao lado da Paróquia Santo Antônio, Ceilândia Sul",
    plusCode: "5WC4+QQH Ceilândia, Brasília - DF",
    lat: -15.8280556,
    lng: -48.0930278,
    mapsLink: "https://maps.app.goo.gl/NBsbVyetFQKC8B3T7"
  },

  /* Categorias por idade na temporada (idade que a criança faz no ano). */
  categorias: [
    { sub: "Sub-7",  de: 6,  ate: 6,  apelido: "Lobinhos",   texto: "Primeiro contato com a bola: coordenação, brincadeira e muito sorriso." },
    { sub: "Sub-9",  de: 7,  ate: 8,  apelido: "Filhotes",   texto: "Condução, passe e chute. Aprender a jogar junto e a perder sem chorar (muito)." },
    { sub: "Sub-11", de: 9,  ate: 10, apelido: "Matilha",    texto: "Fundamentos afiados, posição em campo e os primeiros campeonatos." },
    { sub: "Sub-13", de: 11, ate: 12, apelido: "Caçadores",  texto: "Tática, físico na medida da idade e calendário de jogos." },
    { sub: "Sub-15", de: 13, ate: 15, apelido: "Alcateia",   texto: "Time de competição: intensidade, liderança e vitrine para o próximo passo." }
  ],

  /* Turmas: EXEMPLO até o professor passar a grade real. CONFIRMAR. */
  avisoHorarios: true,
  turmas: [
    { cats: ["Sub-7", "Sub-9"], dias: [2, 4],    inicio: "17:30", fim: "18:30" },
    { cats: ["Sub-11"],         dias: [2, 4],    inicio: "18:30", fim: "19:45" },
    { cats: ["Sub-13"],         dias: [1, 3, 5], inicio: "18:30", fim: "20:00" },
    { cats: ["Sub-15"],         dias: [1, 3, 5], inicio: "19:00", fim: "20:30" },
    { cats: ["Jogos e amistosos"], dias: [6],    inicio: "08:00", fim: "11:00", jogo: true }
  ],

  /* Trajetória: tirada das legendas dos posts. */
  trajetoria: [
    { quando: "2024", titulo: "Nasce a Decoril", texto: "O escudo ganha o ano: 2024. Um campo de bairro na Ceilândia Sul vira escola de futebol para a criançada.", foto: null },
    { quando: "Set 2025", titulo: "Dani Cup Brasil", texto: "“Projeto social, sem condições financeiras, mais um dia disputando.” Foi assim que a gente chegou: na raça.", foto: "img/time-danicup.jpg" },
    { quando: "Jul 2026", titulo: "Campeões da Série Prata", texto: "BSB Cup. A fase final foi no Estádio Mané Garrincha, e a taça voltou com a gente para a Ceilândia.", foto: "img/campeoes-bsb.jpg", destaque: true },
    { quando: "Dez 2026", titulo: "Fechando o ano em campo", texto: "As duas últimas competições do ano, com a torcida dos pais e a ajuda de quem acredita no projeto.", foto: "img/cartaz.jpg" }
  ],

  /* Álbum de fotos (todas do Instagram deles). */
  fotos: [
    { src: "img/campeoes-bsb.jpg",  legenda: "Campeões da Série Prata · BSB Cup 2026", formato: "alta" },
    { src: "img/roda-conversa.jpg", legenda: "A roda de conversa depois do treino", formato: "larga" },
    { src: "img/meninas.jpg",       legenda: "Tem menina na alcateia, sim", formato: "alta" },
    { src: "img/time-danicup.jpg",  legenda: "Time na Dani Cup Brasil · 2025", formato: "larga" },
    { src: "img/camisa-10.jpg",     legenda: "Camisa 10 e o maior torcedor", formato: "alta" },
    { src: "img/familia-1.jpg",     legenda: "Família Decoril na beira do campo", formato: "alta" },
    { src: "img/atleta-quadra.jpg", legenda: "Cria da casa brilhando por aí", formato: "alta" },
    { src: "img/campo-noite.jpg",   legenda: "Refletor aceso: hora do treino", formato: "alta" },
    { src: "img/familia-2.jpg",     legenda: "Lobo não anda sozinho", formato: "alta" }
  ],

  /* Doação: chave Pix do post de 05/12/2026. CONFIRMAR titular e cidade. */
  pix: {
    chave: "00903646196",
    tipo: "CPF",
    nomeRecebedor: "DECORIL",   // CONFIRMAR: nome do titular da chave (até 25 letras)
    cidade: "BRASILIA"
  },
  ajudas: [
    { valor: 15,  texto: "a água e o lanche de um dia de jogo" },
    { valor: 30,  texto: "um par de meiões oficiais" },
    { valor: 60,  texto: "a inscrição de um atleta no campeonato" },
    { valor: 120, texto: "a van de um jogo fora da Ceilândia" }
  ],
  apoiadores: ["Instituto Robert Renan"], // está na camisa: CONFIRMAR se é apoiador

  oQueLevar: [
    "Chuteira society ou tênis",
    "Caneleira",
    "Garrafinha de água com nome",
    "Roupa leve (ou o uniforme)",
    "Toalhinha e casaco para a noite",
    "Vontade de aprender"
  ],

  faq: [
    { p: "Qual a idade para entrar?", r: "De 6 a 15 anos, meninos e meninas. A turma é escolhida pela idade que a criança faz no ano." },
    { p: "Precisa saber jogar?", r: "Não. Quem nunca chutou uma bola começa nos fundamentos, no ritmo dele. O importante é vir com vontade." },
    { p: "Quanto custa?", r: "A Decoril é um projeto social. Chame a gente no Direct ou no WhatsApp que explicamos como funciona a matrícula." },
    { p: "Posso fazer um treino experimental?", r: "Pode. Monte a figurinha do seu craque aqui em cima e mande a mensagem: a gente responde com o melhor dia." },
    { p: "Tem campeonato?", r: "Tem. A alcateia joga copas pelo DF ao longo do ano, como a Dani Cup e a BSB Cup, onde fomos campeões da Série Prata em 2026." },
    { p: "Como posso ajudar o projeto?", r: "Com qualquer valor no Pix, com uniforme, transporte ou lanche para os dias de jogo. Empresas podem estampar a camisa." }
  ]
};
