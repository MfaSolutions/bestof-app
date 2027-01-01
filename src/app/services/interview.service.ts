import { Injectable } from '@angular/core';
import {
  InterviewConfiguration,
  InterviewDifficulty,
  InterviewEvaluation,
  InterviewQuestion,
  InterviewQuestionMode,
  InterviewTopic
} from '../models/interview.model';

const questions: InterviewQuestion[] = [
  {
    id: 'dotnet-async',
    topic: 'C# / .NET',
    technology: '.NET 10',
    difficulty: 'Senior',
    mode: 'general',
    question: 'Dans une API ASP.NET Core, quand utiliseriez-vous Task.WhenAll plutôt que Parallel.ForEachAsync ?',
    context: 'Votre endpoint appelle plusieurs services externes indépendants.',
    expectedAnswer: 'Task.WhenAll convient à un ensemble connu d’opérations asynchrones indépendantes. Parallel.ForEachAsync limite la concurrence sur une séquence. Il faut propager CancellationToken, gérer les erreurs et éviter de bloquer avec .Result ou .Wait().',
    keywords: ['Task.WhenAll', 'asynchrone', 'concurrence', 'CancellationToken', 'exceptions'],
    followUpQuestion: 'Comment limiteriez-vous le nombre d’appels simultanés à un service externe ?'
  },
  {
    id: 'dotnet-di',
    topic: 'C# / .NET',
    technology: 'ASP.NET Core',
    difficulty: 'Intermédiaire',
    mode: 'general',
    question: 'Expliquez les durées de vie Transient, Scoped et Singleton de l’injection de dépendances .NET.',
    context: 'Un service métier est injecté dans un contrôleur et utilise un DbContext.',
    expectedAnswer: 'Transient crée une instance à chaque résolution, Scoped une instance par scope de requête et Singleton une instance partagée. Un singleton ne doit pas capturer directement un service scoped comme DbContext; le cycle de vie doit correspondre à l’état et à la concurrence attendus.',
    keywords: ['Transient', 'Scoped', 'Singleton', 'DbContext', 'thread-safe'],
    followUpQuestion: 'Quel problème peut survenir si un singleton dépend d’un service scoped ?'
  },
  {
    id: 'dotnet-memory',
    topic: 'C# / .NET',
    technology: 'C#',
    difficulty: 'Expert',
    mode: 'general',
    question: 'À quoi servent Span<T> et Memory<T>, et quelles contraintes influencent leur usage ?',
    context: 'Vous optimisez le parsing de messages binaires sans allocations inutiles.',
    expectedAnswer: 'Span<T> représente une vue contiguë sur la mémoire et permet de découper ou traiter des données sans copie. C’est un ref struct limité à la pile, qui ne traverse pas await. Memory<T> peut être conservé dans un objet et utilisé à travers des opérations asynchrones, au prix d’une abstraction différente.',
    keywords: ['sans allocation', 'mémoire', 'ref struct', 'pile', 'await'],
    followUpQuestion: 'Pourquoi un Span<T> ne peut-il pas être conservé à travers un await ?'
  },
  {
    id: 'solid-srp',
    topic: 'SOLID / DDD / TDD',
    technology: 'SOLID',
    difficulty: 'Intermédiaire',
    mode: 'general',
    question: 'Comment reconnaissez-vous une violation du principe de responsabilité unique dans un service métier ?',
    context: 'Un service valide une commande, écrit en base et envoie un e-mail.',
    expectedAnswer: 'Une classe a une seule raison de changer. La validation métier, la persistance et la notification correspondent à des responsabilités ou politiques différentes et peuvent être séparées derrière des abstractions. Il faut toutefois éviter une fragmentation artificielle et conserver une orchestration claire.',
    keywords: ['responsabilité', 'raison de changer', 'validation', 'persistance', 'notification'],
    followUpQuestion: 'Comment éviteriez-vous de transformer cette séparation en trop nombreux petits services ?'
  },
  {
    id: 'ddd-aggregate',
    topic: 'SOLID / DDD / TDD',
    technology: 'Domain-Driven Design',
    difficulty: 'Senior',
    mode: 'general',
    question: 'Quel est le rôle d’une racine d’agrégat et comment protège-t-elle les invariants métier ?',
    context: 'Un panier contient des lignes et ne peut pas être validé s’il est vide.',
    expectedAnswer: 'La racine d’agrégat est le point d’entrée pour modifier les objets de l’agrégat et garantit ses invariants transactionnels. Les autres objets ne sont pas modifiés directement depuis l’extérieur. L’agrégat doit rester assez petit pour limiter les conflits et les transactions.',
    keywords: ['racine', 'agrégat', 'invariant', 'transaction', 'cohérence'],
    followUpQuestion: 'Où placeriez-vous la règle qui interdit de valider un panier vide ?'
  },
  {
    id: 'tdd',
    topic: 'SOLID / DDD / TDD',
    technology: 'TDD',
    difficulty: 'Expert',
    mode: 'general',
    question: 'Décrivez un cycle TDD utile et les limites des tests unitaires avec mocks.',
    context: 'Vous ajoutez une règle de calcul de remise à une application existante.',
    expectedAnswer: 'Le cycle red-green-refactor commence par un test qui échoue, implémente le minimum puis améliore le code en gardant les tests verts. Les tests doivent exprimer le comportement. Des mocks excessifs couplent les tests aux détails d’implémentation; des tests d’intégration sont nécessaires aux frontières importantes.',
    keywords: ['red', 'green', 'refactor', 'comportement', 'intégration'],
    followUpQuestion: 'Quel test ajouteriez-vous pour vérifier le calcul sans figer les détails internes ?'
  },
  {
    id: 'architecture-boundaries',
    topic: 'Architecture',
    technology: 'Clean Architecture',
    difficulty: 'Senior',
    mode: 'general',
    question: 'Comment la Clean Architecture oriente-t-elle les dépendances entre domaine, application et infrastructure ?',
    context: 'Une application métier utilise SQL Server et une API tierce.',
    expectedAnswer: 'Les dépendances de code pointent vers le cœur métier. Le domaine et les cas d’usage ne dépendent pas de SQL ou du framework web; l’infrastructure implémente des abstractions définies vers l’intérieur. La séparation doit protéger la logique métier sans multiplier les couches inutiles.',
    keywords: ['dépendances', 'domaine', 'application', 'infrastructure', 'abstraction'],
    followUpQuestion: 'Où définiriez-vous l’interface d’un dépôt utilisé par un cas d’usage ?'
  },
  {
    id: 'architecture-cqrs',
    topic: 'Architecture',
    technology: 'CQRS',
    difficulty: 'Expert',
    mode: 'general',
    question: 'Quand CQRS apporte-t-il une valeur réelle et quels coûts introduit-il ?',
    context: 'Un système a des lectures très fréquentes et des règles d’écriture complexes.',
    expectedAnswer: 'CQRS sépare les modèles de lecture et d’écriture lorsque leurs besoins diffèrent fortement, par exemple pour optimiser les projections ou isoler des règles métier. Il ajoute de la complexité, des projections à maintenir et parfois de la cohérence éventuelle; il n’est pas justifié par défaut.',
    keywords: ['lecture', 'écriture', 'modèle', 'cohérence', 'complexité'],
    followUpQuestion: 'Comment traiteriez-vous une lecture immédiatement après une commande si les projections sont asynchrones ?'
  },
  {
    id: 'architecture-microservices',
    topic: 'Architecture',
    technology: 'Systèmes distribués',
    difficulty: 'Intermédiaire',
    mode: 'general',
    question: 'Quels critères vous feraient choisir un monolithe modulaire plutôt que des microservices ?',
    context: 'Une équipe construit un nouveau produit dont le domaine évolue encore.',
    expectedAnswer: 'Un monolithe modulaire réduit les coûts opérationnels et facilite les transactions cohérentes tout en imposant des frontières internes. Les microservices sont utiles lorsque des domaines ou équipes ont besoin de déploiements, scalabilité ou ownership indépendants, en acceptant les coûts réseau, observabilité et cohérence distribuée.',
    keywords: ['monolithe modulaire', 'frontières', 'déploiement', 'cohérence', 'opérationnel'],
    followUpQuestion: 'Quel signal mesurable vous pousserait à extraire un module en service indépendant ?'
  },
  {
    id: 'azure-resilience',
    topic: 'Azure / DevOps',
    technology: 'Azure',
    difficulty: 'Senior',
    mode: 'general',
    question: 'Comment concevoiriez-vous les appels d’une API .NET à une dépendance Azure instable ?',
    context: 'Une panne temporaire de Service Bus ne doit pas bloquer toute l’API.',
    expectedAnswer: 'Configurer des délais d’attente, des retries bornés avec backoff et jitter seulement pour les erreurs transitoires, et un circuit breaker si pertinent. Respecter l’idempotence, propager la cancellation, instrumenter les dépendances et prévoir une stratégie de dégradation ou de mise en file.',
    keywords: ['timeout', 'retry', 'backoff', 'idempotence', 'circuit breaker'],
    followUpQuestion: 'Pourquoi un retry sans limite peut-il aggraver une panne ?'
  },
  {
    id: 'devops-pipeline',
    topic: 'Azure / DevOps',
    technology: 'CI/CD',
    difficulty: 'Intermédiaire',
    mode: 'general',
    question: 'Quelles étapes essentielles incluriez-vous dans un pipeline CI/CD pour une API .NET ?',
    context: 'L’équipe déploie sur Azure plusieurs fois par semaine.',
    expectedAnswer: 'Restaurer et compiler de façon reproductible, exécuter tests et analyses, produire un artefact immuable, puis déployer avec approbations ou contrôles adaptés. Les secrets ne sont pas dans le dépôt, les migrations et health checks sont maîtrisés, et un rollback ou une stratégie progressive est disponible.',
    keywords: ['build', 'tests', 'artefact', 'secrets', 'rollback'],
    followUpQuestion: 'Comment éviter qu’un artefact différent soit reconstruit entre les environnements ?'
  },
  {
    id: 'devops-observability',
    topic: 'Azure / DevOps',
    technology: 'Observabilité',
    difficulty: 'Expert',
    mode: 'general',
    question: 'Comment distinguez-vous logs, métriques et traces dans le diagnostic d’un incident distribué ?',
    context: 'Une requête traverse une API, une file et deux services.',
    expectedAnswer: 'Les métriques montrent des tendances et alertent sur des signaux agrégés, les logs donnent des événements détaillés et les traces suivent une requête entre services avec propagation du contexte. Corrélation, cardinalité maîtrisée, échantillonnage et données sensibles doivent être considérés.',
    keywords: ['métriques', 'logs', 'traces', 'corrélation', 'cardinalité'],
    followUpQuestion: 'Quelles métriques utiliserez-vous pour détecter une hausse de latence avant les erreurs ?'
  },
  {
    id: 'messaging-idempotence',
    topic: 'Messaging / Reactive',
    technology: 'RabbitMQ / Kafka',
    difficulty: 'Senior',
    mode: 'general',
    question: 'Comment rendez-vous un consommateur de messages idempotent malgré les livraisons répétées ?',
    context: 'Le broker garantit une livraison au moins une fois et le traitement met à jour une commande.',
    expectedAnswer: 'Le traitement doit tolérer les doublons en utilisant un identifiant stable de message ou d’opération et une contrainte/enregistrement de déduplication, idéalement dans la même transaction que l’effet métier. Les acknowledgements ont lieu après traitement et les erreurs permanentes sont isolées.',
    keywords: ['idempotent', 'doublons', 'identifiant', 'transaction', 'acknowledgement'],
    followUpQuestion: 'Pourquoi dédupliquer uniquement en mémoire ne suffit-il pas après un redémarrage ?'
  },
  {
    id: 'messaging-order',
    topic: 'Messaging / Reactive',
    technology: 'Kafka',
    difficulty: 'Intermédiaire',
    mode: 'general',
    question: 'Comment Kafka associe-t-il partitions et ordre des messages ?',
    context: 'Les événements d’une même commande doivent rester ordonnés.',
    expectedAnswer: 'L’ordre est garanti au sein d’une partition, pas entre toutes les partitions. Une clé stable comme l’identifiant de commande permet de router ses événements vers la même partition. Le nombre de partitions influence parallélisme et répartition des consommateurs.',
    keywords: ['partition', 'ordre', 'clé', 'parallélisme', 'consumer group'],
    followUpQuestion: 'Quel compromis apparaît si une seule clé concentre une grande partie du trafic ?'
  },
  {
    id: 'messaging-rx',
    topic: 'Messaging / Reactive',
    technology: 'Rx.NET',
    difficulty: 'Expert',
    mode: 'general',
    question: 'Quelle différence pratique entre Switch et Concat dans une séquence Rx.NET ?',
    context: 'Une recherche démarre à chaque modification d’un champ texte.',
    expectedAnswer: 'Concat s’abonne aux séquences internes l’une après l’autre et conserve leur ordre. Switch se désabonne de la séquence précédente lorsque la suivante arrive, ce qui convient aux recherches où seul le résultat le plus récent est utile. La gestion d’erreurs et l’annulation restent à définir.',
    keywords: ['Concat', 'Switch', 'séquence', 'désabonne', 'annulation'],
    followUpQuestion: 'Pourquoi Switch est-il adapté à une recherche déclenchée à chaque frappe ?'
  },
  {
    id: 'sql-index',
    topic: 'SQL / EF Core',
    technology: 'SQL Server',
    difficulty: 'Intermédiaire',
    mode: 'general',
    question: 'Comment diagnostiqueriez-vous une requête SQL Server lente avant d’ajouter un index ?',
    context: 'Un endpoint liste les commandes récentes et son temps de réponse a augmenté.',
    expectedAnswer: 'Examiner le plan d’exécution réel, les lectures logiques, la sélectivité, les statistiques et les prédicats. Vérifier les index existants et les scans, mesurer sur des données représentatives et considérer le coût des index sur les écritures avant tout changement.',
    keywords: ['plan d’exécution', 'lectures', 'sélectivité', 'statistiques', 'index'],
    followUpQuestion: 'Quel coût un index supplémentaire impose-t-il lors des insertions et mises à jour ?'
  },
  {
    id: 'efcore-tracking',
    topic: 'SQL / EF Core',
    technology: 'Entity Framework Core',
    difficulty: 'Senior',
    mode: 'general',
    question: 'Quand choisir AsNoTracking et comment repéreriez-vous un problème N+1 avec EF Core ?',
    context: 'Une page charge une liste de commandes et affiche leurs lignes.',
    expectedAnswer: 'AsNoTracking convient aux lectures sans modification suivie et réduit le coût du change tracker. N+1 se manifeste par des requêtes répétées lors de l’accès aux relations; inspecter le SQL et le nombre d’appels, puis choisir une projection ou un chargement explicite/adapté en évaluant le volume.',
    keywords: ['AsNoTracking', 'change tracker', 'N+1', 'projection', 'requêtes'],
    followUpQuestion: 'Pourquoi Include n’est-il pas toujours la meilleure réponse au problème N+1 ?'
  },
  {
    id: 'efcore-concurrency',
    topic: 'SQL / EF Core',
    technology: 'Entity Framework Core',
    difficulty: 'Expert',
    mode: 'general',
    question: 'Comment gérez-vous une concurrence optimiste avec EF Core ?',
    context: 'Deux utilisateurs modifient simultanément le même enregistrement.',
    expectedAnswer: 'Utiliser un jeton de concurrence comme rowversion, détecter DbUpdateConcurrencyException et décider d’une stratégie métier: recharger et fusionner, demander une nouvelle saisie ou rejeter la modification. Une transaction seule ne résout pas nécessairement la concurrence entre requêtes.',
    keywords: ['concurrence optimiste', 'rowversion', 'DbUpdateConcurrencyException', 'fusionner', 'transaction'],
    followUpQuestion: 'Dans quels cas préférez-vous rejeter la modification plutôt que fusionner automatiquement ?'
  },
  {
    id: 'coding-cache',
    topic: 'C# / .NET',
    technology: 'C# / .NET',
    difficulty: 'Senior',
    mode: 'live-coding',
    question: 'Implémentez un cache mémoire asynchrone qui évite de lancer plusieurs chargements simultanés pour la même clé.',
    context: 'Plusieurs requêtes concurrentes demandent la même donnée distante.',
    expectedAnswer: 'Associer la clé à une tâche partagée, protéger sa création de manière concurrente, appliquer expiration et cancellation avec précaution, puis retirer les tâches échouées ou expirées. En production, considérer un cache distribué si plusieurs instances sont concernées.',
    keywords: ['concurrence', 'Task', 'clé', 'expiration', 'exceptions'],
    followUpQuestion: 'Comment évitez-vous de conserver indéfiniment une tâche échouée dans le cache ?'
  },
  {
    id: 'coding-linq',
    topic: 'C# / .NET',
    technology: 'C# / LINQ',
    difficulty: 'Intermédiaire',
    mode: 'live-coding',
    question: 'Écrivez une méthode qui regroupe des événements par identifiant, conserve le plus récent et ignore les entrées invalides.',
    context: 'Les événements peuvent être nombreux et leur date peut être absente.',
    expectedAnswer: 'Valider les entrées, grouper par identifiant, choisir le maximum par date avec une règle explicite pour les dates nulles, et retourner un résultat déterministe. Expliquer complexité temporelle et mémoire, et ajouter des tests pour doublons et données invalides.',
    keywords: ['GroupBy', 'date', 'null', 'complexité', 'tests'],
    followUpQuestion: 'Quelle approche choisiriez-vous si la séquence ne tient pas en mémoire ?'
  },
  {
    id: 'coding-testing',
    topic: 'SOLID / DDD / TDD',
    technology: 'Tests automatisés',
    difficulty: 'Senior',
    mode: 'live-coding',
    question: 'Concevez des tests pour une règle qui refuse une commande si le stock disponible est insuffisant.',
    context: 'La règle doit être testable sans base de données ni service externe.',
    expectedAnswer: 'Tester les cas limites: stock suffisant, insuffisant et quantité invalide. Isoler la décision métier des dépendances, vérifier résultat et effets attendus, puis compléter par un test d’intégration pour la réservation réelle si nécessaire.',
    keywords: ['cas limites', 'insuffisant', 'quantité', 'isoler', 'intégration'],
    followUpQuestion: 'Quelle différence faites-vous entre tester la règle métier et tester la réservation en base ?'
  },
  {
    id: 'design-orders',
    topic: 'Architecture',
    technology: 'System design',
    difficulty: 'Senior',
    mode: 'system-design',
    question: 'Concevez un système de gestion de commandes capable d’absorber des pics de trafic et de prévenir les doubles commandes.',
    context: 'Les paiements sont asynchrones et doivent être rapprochés des commandes.',
    expectedAnswer: 'Définir les frontières et API, persister la commande avec clé d’idempotence, publier les événements de façon fiable via outbox, traiter les paiements de manière asynchrone, et prévoir retries, DLQ, observabilité et cohérence éventuelle.',
    keywords: ['idempotence', 'outbox', 'asynchrone', 'cohérence', 'observabilité'],
    followUpQuestion: 'Comment garantissez-vous la publication de l’événement si la base est disponible mais le broker ne l’est pas ?'
  },
  {
    id: 'design-resilience',
    topic: 'Azure / DevOps',
    technology: 'Architecture Azure',
    difficulty: 'Expert',
    mode: 'system-design',
    question: 'Proposez une architecture Azure résiliente pour une API utilisée dans plusieurs régions.',
    context: 'L’application doit rester disponible lors de la perte d’une région.',
    expectedAnswer: 'Clarifier RTO/RPO, répartir le trafic, déployer l’application et ses dépendances avec redondance régionale, choisir une stratégie de réplication des données et de bascule, puis tester régulièrement le plan de reprise et mesurer les objectifs.',
    keywords: ['RTO', 'RPO', 'région', 'réplication', 'bascule'],
    followUpQuestion: 'Quel compromis de cohérence ou de latence implique votre stratégie de réplication ?'
  },
  {
    id: 'design-events',
    topic: 'Messaging / Reactive',
    technology: 'Architecture événementielle',
    difficulty: 'Intermédiaire',
    mode: 'system-design',
    question: 'Concevez le traitement fiable d’un événement métier reçu plusieurs fois et dans le désordre.',
    context: 'Chaque événement contient un identifiant, une version et un horodatage.',
    expectedAnswer: 'Dédupliquer avec un identifiant stable, contrôler les versions ou séquences par entité, appliquer les changements de façon idempotente, isoler les messages invalides et rendre explicites les limites d’ordre et de cohérence.',
    keywords: ['identifiant', 'dédupliquer', 'version', 'idempotent', 'ordre'],
    followUpQuestion: 'Que faites-vous si la version suivante arrive avant la version attendue ?'
  },
  {
    id: 'lead-review',
    topic: 'SOLID / DDD / TDD',
    technology: 'Leadership technique',
    difficulty: 'Senior',
    mode: 'tech-lead',
    question: 'Comment conduisez-vous une revue de code lorsqu’une solution fonctionne mais introduit une dette technique ?',
    context: 'Le changement est urgent et l’équipe n’est pas d’accord sur le niveau de refactoring.',
    expectedAnswer: 'Évaluer le risque et l’impact, distinguer blocage de qualité et préférence personnelle, expliquer les compromis avec des exemples, convenir d’un périmètre minimal sûr et suivre les actions de dette avec responsabilité et échéance.',
    keywords: ['risque', 'compromis', 'blocage', 'périmètre', 'suivi'],
    followUpQuestion: 'Comment décidez-vous si cette dette doit empêcher la livraison ?'
  },
  {
    id: 'lead-incident',
    topic: 'Azure / DevOps',
    technology: 'Leadership technique',
    difficulty: 'Expert',
    mode: 'tech-lead',
    question: 'Quelle est votre approche pour guider une équipe pendant un incident de production majeur ?',
    context: 'Les erreurs augmentent après un déploiement récent.',
    expectedAnswer: 'Prioriser l’impact utilisateur et la stabilisation, nommer un responsable de coordination, partager des faits et décisions, envisager rollback ou mitigation, puis documenter l’incident et conduire un retour d’expérience sans blâme avec actions mesurables.',
    keywords: ['impact', 'coordination', 'rollback', 'communication', 'retour d’expérience'],
    followUpQuestion: 'Quels signaux vous font choisir un rollback plutôt qu’un correctif immédiat ?'
  },
  {
    id: 'lead-mentoring',
    topic: 'Architecture',
    technology: 'Mentorat',
    difficulty: 'Intermédiaire',
    mode: 'tech-lead',
    question: 'Comment faites-vous progresser un développeur qui répète une erreur de conception malgré les retours ?',
    context: 'Les revues de code deviennent une source de frustration dans l’équipe.',
    expectedAnswer: 'Comprendre le contexte et les obstacles, donner un retour spécifique et bienveillant, proposer du pair programming ou des exemples, clarifier les conventions d’équipe puis suivre les progrès sans stigmatiser.',
    keywords: ['contexte', 'retour', 'pair programming', 'conventions', 'suivre'],
    followUpQuestion: 'Comment adaptez-vous votre accompagnement si le problème vient d’une règle d’équipe mal comprise ?'
  }
];

const difficultyRank: Record<InterviewDifficulty, number> = {
  'Intermédiaire': 1,
  Senior: 2,
  Expert: 3
};

const modeQuestionType: Partial<Record<InterviewConfiguration['mode'], InterviewQuestionMode>> = {
  'live-coding': 'live-coding',
  'system-design': 'system-design',
  'tech-lead': 'tech-lead'
};

@Injectable({ providedIn: 'root' })
export class InterviewService {
  getAvailableQuestions(configuration: InterviewConfiguration): InterviewQuestion[] {
    const requiredMode = modeQuestionType[configuration.mode];

    return questions.filter(question =>
      configuration.topics.includes(question.topic) &&
      difficultyRank[question.difficulty] <= difficultyRank[configuration.difficulty] &&
      (configuration.mode === 'complete' || configuration.mode === 'deep-dive'
        ? question.mode === 'general'
        : question.mode === requiredMode)
    );
  }

  createQuestionSet(configuration: InterviewConfiguration): InterviewQuestion[] {
    const availableQuestions = this.shuffle(this.getAvailableQuestions(configuration));
    if (configuration.mode === 'deep-dive') {
      availableQuestions.sort((left, right) => difficultyRank[right.difficulty] - difficultyRank[left.difficulty]);
    }
    return availableQuestions.slice(0, configuration.questionCount);
  }

  evaluate(question: InterviewQuestion, answer: string): InterviewEvaluation {
    const normalizedAnswer = ` ${this.normalize(answer)} `;
    const matchedKeywords = question.keywords.filter(keyword =>
      normalizedAnswer.includes(` ${this.normalize(keyword)} `)
    );
    const missingKeywords = question.keywords.filter(keyword => !matchedKeywords.includes(keyword));
    const conceptScore = question.keywords.length
      ? (matchedKeywords.length / question.keywords.length) * 80
      : 0;
    const detailScore = Math.min(answer.trim().length / 400, 1) * 20;

    return {
      questionId: question.id,
      topic: question.topic,
      question: question.question,
      answer,
      score: Math.round(conceptScore + detailScore),
      matchedKeywords,
      missingKeywords,
      expectedAnswer: question.expectedAnswer,
      followUpQuestion: question.followUpQuestion
    };
  }

  createSkippedEvaluation(question: InterviewQuestion): InterviewEvaluation {
    return {
      questionId: question.id,
      topic: question.topic,
      question: question.question,
      answer: '',
      score: 0,
      matchedKeywords: [],
      missingKeywords: question.keywords,
      expectedAnswer: question.expectedAnswer,
      followUpQuestion: question.followUpQuestion
    };
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  private shuffle<T>(items: T[]): T[] {
    const shuffled = [...items];

    for (let index = shuffled.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }

    return shuffled;
  }
}
