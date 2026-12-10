import "dotenv/config";
import { db } from "./src/prisma/db";

/**
 * Cria exercícios de exemplo do Laboratório de Escrita para uma conta.
 * Idempotente: um exercício com o mesmo título para o mesmo usuário não é criado
 * de novo. Precisa do `npm run dev` rodando e da conta criada em /cadastro.
 *
 *   npm run seed:lab -- seu@email.com
 *
 * Todas as referências apontam para fontes reais e verificáveis. Os textos são
 * sínteses escritas para o app a partir dessas fontes (referenceType "sintese"),
 * não citações literais, e por isso não são atribuídos como texto do autor.
 */
const EMAIL = process.argv[2]?.trim().toLowerCase() || process.env.SEED_USER_EMAIL || "eu@diario.local";
const CONSULTADO_EM = new Date("2026-12-10T00:00:00Z");

type ReferenciaSeed = {
    title: string;
    content: string;
    author: string;
    sourceName: string;
    sourceUrl: string;
    publishedAt: string;
    materialType: string;
};

type ExercicioSeed = {
    title: string;
    theme: string;
    centralQuestion: string;
    context: string;
    objective: string;
    category: "filosofia" | "tecnologia";
    difficulty: "exploracao" | "aprofundamento" | "desafio";
    references: [ReferenciaSeed, ReferenciaSeed];
};

const EXERCICIOS: ExercicioSeed[] = [
    {
        title: "Ferramentas que pensam com a gente",
        theme: "Inteligência artificial e autonomia intelectual",
        centralQuestion:
            "A inteligência artificial está ampliando a capacidade intelectual humana ou tornando o ser humano dependente de ferramentas que pensam por ele?",
        context:
            "Toda nova tecnologia do pensamento despertou a mesma desconfiança: será que, ao confiar numa ferramenta, deixamos de exercitar uma capacidade nossa? Há mais de dois mil anos, a escrita foi acusada de enfraquecer a memória. Hoje, assistentes de IA resumem, escrevem e sugerem ideias. Ao mesmo tempo, há quem defenda que a mente nunca esteve só dentro da cabeça: cadernos, calculadoras e agendas sempre fizeram parte do nosso modo de pensar.",
        objective:
            "Pensar sobre onde termina a ajuda e começa a dependência, e sobre o que, para você, conta como pensar por si mesmo.",
        category: "tecnologia",
        difficulty: "aprofundamento",
        references: [
            {
                title: "O mito de Theuth: a escrita como remédio para a memória?",
                content:
                    "No diálogo Fedro, Platão põe na boca de Sócrates um mito egípcio. O deus Theuth, inventor dos números, da geometria e das letras, apresenta suas criações ao rei Thamus e defende a escrita como um remédio para a memória e para a sabedoria. Thamus discorda. Para ele, quem aprender as letras vai confiar nos sinais escritos, que estão fora de si, e deixará de exercitar a lembrança que vem de dentro. A escrita seria um remédio para recordar, não para lembrar. Os alunos teriam acesso a muita informação sem ensino de verdade e pareceriam saber muito, sendo na maior parte ignorantes.\n\nSócrates acrescenta que o texto escrito é como uma pintura: parece vivo, mas, quando se faz uma pergunta a ele, responde sempre a mesma coisa e não consegue se defender sozinho. Ironicamente, conhecemos essa crítica à escrita justamente porque Platão a escreveu.",
                author: "Platão (síntese do Marginália a partir da tradução de Harold N. Fowler)",
                sourceName: "Platão, Fedro, 274c–275b. Perseus Digital Library",
                sourceUrl:
                    "https://cts.perseids.org/read/greekLit/tlg0059/tlg012/perseus-eng2/274",
                publishedAt: "c. 370 a.C.",
                materialType: "Diálogo filosófico (síntese)",
            },
            {
                title: "A mente estendida",
                content:
                    "Em 1998, os filósofos Andy Clark e David Chalmers publicaram o artigo \"The Extended Mind\", com uma pergunta simples: onde termina a mente e começa o resto do mundo? A resposta deles é que nem sempre na pele ou no crânio. Quando um recurso externo cumpre o mesmo papel que um processo interno cumpriria, ele faz parte do processo cognitivo.\n\nO exemplo mais conhecido é o de Otto, que tem perda de memória e anota tudo num caderno. Quando quer ir a um museu, consulta o caderno para saber o endereço, assim como Inga, sem esse problema, consulta a própria memória. Para os autores, o caderno de Otto funciona como parte da memória dele: está sempre disponível, ele confia no que está escrito e as informações foram registradas por ele mesmo.\n\nO argumento não diz que toda ferramenta é parte da mente, mas propõe critérios para pensar quando uma ferramenta deixa de ser só um apoio externo e passa a integrar a forma como pensamos.",
                author: "Andy Clark e David Chalmers (síntese do Marginália)",
                sourceName: "Analysis, v. 58, n. 1, p. 7–19, Oxford University Press",
                sourceUrl: "https://doi.org/10.1093/analys/58.1.7",
                publishedAt: "1998-01",
                materialType: "Artigo acadêmico (síntese)",
            },
        ],
    },
    {
        title: "Pensar por conta própria",
        theme: "Autonomia, costume e coragem de pensar",
        centralQuestion:
            "O que significa, na prática, pensar por conta própria, e o que nos impede de fazer isso?",
        context:
            "Pensar com autonomia parece um ideal óbvio, mas raramente é simples. Seguimos opiniões de especialistas, hábitos do nosso grupo e o que \"todo mundo\" acha, muitas vezes por comodidade. Pensadores do século XVIII e XIX trataram esse problema de ângulos diferentes: um como questão de coragem individual, outro como pressão do costume e da sociedade sobre o indivíduo.",
        objective:
            "Observar situações da sua vida em que você pensou por si ou apenas seguiu uma opinião pronta, e o que fez diferença em cada caso.",
        category: "filosofia",
        difficulty: "exploracao",
        references: [
            {
                title: "Sapere aude: a saída da menoridade",
                content:
                    "Em dezembro de 1784, Immanuel Kant publicou na revista Berlinische Monatsschrift uma resposta à pergunta \"O que é esclarecimento?\". Para ele, esclarecimento é a saída do ser humano de uma menoridade pela qual ele próprio é culpado. Menoridade é a incapacidade de usar o próprio entendimento sem a direção de outra pessoa. A culpa é nossa quando a causa não é falta de entendimento, e sim falta de decisão e de coragem para usá-lo.\n\nKant resume o lema do esclarecimento numa expressão latina: sapere aude, \"ousa saber\", ou \"tem coragem de servir-te do teu próprio entendimento\". Ele aponta a preguiça e a covardia como os motivos pelos quais tantas pessoas continuam menores por toda a vida. É cômodo ter um livro que pensa por mim, um conselheiro que tem consciência por mim, um médico que decide a minha dieta.\n\nPara Kant, é difícil sair dessa condição sozinho, mas um público pode se esclarecer aos poucos, desde que tenha liberdade para fazer uso público da razão.",
                author: "Immanuel Kant (síntese do Marginália)",
                sourceName:
                    "\"Beantwortung der Frage: Was ist Aufklärung?\", Berlinische Monatsschrift. Texto em alemão no Wikisource",
                sourceUrl:
                    "https://de.wikisource.org/wiki/Beantwortung_der_Frage:_Was_ist_Aufkl%C3%A4rung%3F",
                publishedAt: "1784-12",
                materialType: "Ensaio filosófico (síntese)",
            },
            {
                title: "O despotismo do costume",
                content:
                    "No livro Sobre a liberdade, de 1859, John Stuart Mill dedica o terceiro capítulo à individualidade como um dos elementos do bem-estar. Mill observa que muitas pessoas não se perguntam o que preferem ou o que combina com o seu caráter, e sim o que é adequado à sua posição ou o que costumam fazer pessoas como elas. Assim, até nas escolhas que deveriam ser livres, o primeiro pensamento é a conformidade.\n\nPara Mill, quem deixa o mundo escolher seu plano de vida só precisa da capacidade de imitar. Quem escolhe por si usa todas as faculdades: observação para ver, raciocínio e julgamento para prever, firmeza para decidir. Ele compara a natureza humana a uma árvore, que precisa crescer e se desenvolver para todos os lados, e não a uma máquina construída segundo um modelo.\n\nMill chama de despotismo do costume a força que faz da tradição um obstáculo ao progresso e à originalidade, e defende que a diversidade de modos de vida é valiosa mesmo quando parece excêntrica.",
                author: "John Stuart Mill (síntese do Marginália)",
                sourceName: "On Liberty, cap. III, \"Of Individuality\". Project Gutenberg",
                sourceUrl: "https://www.gutenberg.org/ebooks/34901",
                publishedAt: "1859",
                materialType: "Livro, capítulo (síntese)",
            },
        ],
    },
];

async function main() {
    const userId =
        (await db.orm.public.User.where({ email: EMAIL }).first())?.id;

    if (!userId) {
        throw new Error(
            `Nenhuma conta com o email ${EMAIL}. Crie a conta em /cadastro e rode: npm run seed:lab -- seu@email.com`,
        );
    }

    for (const ex of EXERCICIOS) {
        const existente = await db.orm.public.WritingExercise.where({
            userId,
            title: ex.title,
        }).first();

        if (existente) {
            console.log(`Já existia: ${ex.title}`);
            continue;
        }

        const { references, ...dados } = ex;
        await db.transaction(async (tx) => {
            const exercicio = await tx.orm.public.WritingExercise.create({
                ...dados,
                userId,
            });
            for (const [i, ref] of references.entries()) {
                await tx.orm.public.ReferenceText.create({
                    ...ref,
                    exerciseId: exercicio.id,
                    position: i + 1,
                    consultedAt: CONSULTADO_EM,
                    referenceType: "sintese",
                });
            }
        });
        console.log(`Criado: ${ex.title}`);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exitCode = 1;
    })
    .finally(() => db.close());
