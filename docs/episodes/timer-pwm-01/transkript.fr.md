# Timer et PWM — transcription française

[Introduction : logos IncluLearn.ai et THM.]

[Schéma : trois signaux PWM à 20 %, 50 % et 80 % de rapport cyclique. Des modèles de LED, moteur et chauffage illustrent leurs réponses.]

La modulation de largeur d’impulsion, ou MLI, aussi appelée PWM, alterne entre un état haut et un état bas. Ici, la période reste constante. Le rapport cyclique est la proportion du temps passée à l’état haut : par exemple vingt, cinquante ou quatre-vingts pour cent. On modifie ainsi la commande moyenne sans niveau analogique intermédiaire. On utilise notamment cette technique pour faire varier une LED, commander un moteur à courant continu ou un chauffage. Pour une charge résistive idéale à niveau de marche constant, la puissance moyenne est proportionnelle au rapport cyclique. L’œil intègre la lumière dans le temps, mais ne crée pas de puissance électrique. L’inertie mécanique lisse la vitesse du moteur et l’inertie thermique ralentit la réponse du chauffage. En réalité, ces effets ne sont pas nécessairement linéaires. Une fréquence trop basse peut provoquer un scintillement ou des variations de couple. Comment un microcontrôleur peut-il produire ce signal sans que le processeur commute en permanence ?

[Schéma : cœur Cortex-M4 et périphérique TIM1 dans le microcontrôleur.]

Un timer matériel peut fournir une base de temps régulière et provoquer des changements de niveau répétés pendant que le processeur accomplit d’autres tâches. Dans le STM32F429, les timers sont des périphériques du microcontrôleur. Le Cortex-M4 est le cœur du processeur : ce sont deux choses distinctes. Suivons le chemin de l’horloge d’entrée du timer jusqu’à la référence PWM interne.

[Schéma : distribution de l’horloge vers TIM1 par APB2 ; l’hypothèse de 1 MHz est distincte de la configuration du cours.]

Le point de départ est l’horloge d’entrée du timer. Dans le STM32, l’arbre d’horloge la distribue ; elle dépend notamment de la configuration de l’horloge du bus. TIM1 est relié à APB2. Dans l’exemple de configuration du manuel de travaux pratiques, SystemCoreClock vaut cent soixante-huit mégahertz. Ce n’est pas automatiquement l’horloge d’entrée du timer. Pour la déterminer, il faut vérifier la configuration réelle de RCC, le prédiviseur APB2 et TIMPRE. Pour notre modèle de calcul distinct, nous supposons explicitement une horloge de timer à un mégahertz ; ce n’est pas l’horloge réelle du cours.

[Animation : dix fronts d’entrée font avancer CNT ; CNT compte de zéro à neuf.]

Le prédiviseur produit l’horloge du compteur à partir de l’horloge d’entrée. Lorsque le registre PSC contient neuf, le diviseur interne parcourt dix états, de zéro à neuf. Ce n’est qu’après dix fronts de l’horloge d’entrée du timer que CNT avance d’un pas. La valeur finale enregistrée est neuf : le diviseur vaut donc PSC plus un, soit dix. Un mégahertz devient ainsi cent kilohertz. Le compteur CNT s’incrémente à chaque cycle de son horloge. Le registre d’auto-rechargement ARR contient lui aussi neuf. CNT parcourt donc dix valeurs de zéro à neuf, puis revient à zéro. Dix pas à cent kilohertz constituent une période complète de cent microsecondes, ce qui correspond à dix kilohertz.

[Schéma : escalier de CNT et OC1REF ; le signal descend à CNT = CCR1 et remonte au retour à zéro.]

Ajoutons maintenant la comparaison de sortie. Dans notre exemple, le registre de capture et comparaison CCR1 contient la valeur quatre. En mode PWM un idéalisé, la référence interne est à l’état haut pour les valeurs de compteur zéro, un, deux et trois. À partir de la valeur quatre, elle est à l’état bas. Après le retour à zéro, la séquence recommence. Quatre pas sur dix sont à l’état haut : le rapport cyclique est de quarante pour cent. Modifier CCR déplace la frontière entre les états haut et bas. Modifier le prédiviseur ou ARR agit respectivement sur la base de temps ou sur la période.

[Schéma : référence de sortie, activation du canal et de la sortie principale, polarité ; conflit SDRAM sur PE11.]

Jusqu’ici, nous avons considéré un signal interne idéalisé du timer. Pour qu’il apparaisse sur une broche réelle, une configuration supplémentaire est nécessaire : le canal du timer concerné doit être activé, le GPIO doit utiliser la bonne fonction alternative et, sur TIM1, la sortie principale doit également être activée. Dans le TP PES, le segment DOT de l’afficheur est commandé par le canal deux de TIM1 sur la broche PE11 ; on utilise ici CCR2 et non CCR1. Le segment est actif à l’état bas et la sélection du chiffre doit également être correcte. Sur le kit Discovery, PE11 est aussi reliée à une ligne de données SDRAM : les deux fonctions ne peuvent pas être actives simultanément.

[Schéma : modifier ARR change la période et la proportion à l’état haut ; deux questions apparaissent.]

L’arbre d’horloge fournit l’horloge du timer, le prédiviseur la ralentit, ARR détermine la durée d’un cycle du compteur et la valeur de comparaison détermine la proportion à l’état haut interne dans le mode PWM choisi. Modifier ARR ne change pas automatiquement la valeur enregistrée dans CCR ; le rapport cyclique peut donc aussi changer. Le signal visible sur la carte dépend également des autorisations, des polarités et du câblage. Pour finir, deux questions : quels registres modifieriez-vous pour diviser par deux la fréquence PWM ? Et pourquoi un signal interne actif à l’état haut ne signifie-t-il pas automatiquement que le segment DOT s’allume ?

[Générique : logos IncluLearn.ai, THM et logo officiel français de cofinancement européen ; partenaires et site du projet.]

Cette vidéo pédagogique a été réalisée dans le cadre du projet IncluLearn.ai à la Technische Hochschule Mittelhessen. Le projet est porté par l’Institut de technologie et d’informatique, ITI, et par BliZ, le centre pour les étudiants aveugles et malvoyants. La Carl-Strehl-Schule-Marburg, blista, est un partenaire associé de terrain. Le projet est financé par le Fonds européen de développement régional, FEDER, et par le Land de Hesse. Cofinancé par l’Union européenne.
