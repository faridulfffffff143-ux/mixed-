export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizDeck {
  id: 'quiz-gk' | 'quiz-science' | 'quiz-math' | 'quiz-heritage';
  title: string;
  titleBn: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Mixed';
  estimatedMinutes: number;
  description: string;
  questions: QuizQuestion[];
}

export const QUIZ_DECKS: QuizDeck[] = [
  {
    id: 'quiz-gk',
    title: 'World Geography & General Knowledge',
    titleBn: 'বিশ্ব ভূগোল ও সাধারণ জ্ঞান',
    category: 'General Knowledge',
    difficulty: 'Mixed',
    estimatedMinutes: 3,
    description: 'Capitals, oceans, landmarks, and surprising global records with clear explanations.',
    questions: [
      {
        id: 'gk-1',
        question: 'Which ocean is the deepest on Earth, containing the Mariana Trench?',
        options: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'],
        correctIndex: 2,
        explanation: 'The Pacific Ocean contains Challenger Deep in the Mariana Trench, reaching nearly 11,000 meters deep.',
      },
      {
        id: 'gk-2',
        question: 'What is the capital city of Canada?',
        options: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'],
        correctIndex: 2,
        explanation: 'Ottawa in Ontario is the federal capital of Canada, chosen in 1857 by Queen Victoria.',
      },
      {
        id: 'gk-3',
        question: 'Which country has the most natural lakes in the world?',
        options: ['Finland', 'Canada', 'United States', 'Russia'],
        correctIndex: 1,
        explanation: 'Canada holds over 60% of all natural lakes on Earth, totaling more than 879,000 lakes.',
      },
      {
        id: 'gk-4',
        question: 'Which desert is the largest hot desert on Earth?',
        options: ['Gobi Desert', 'Kalahari Desert', 'Sahara Desert', 'Arabian Desert'],
        correctIndex: 2,
        explanation: 'The Sahara spans roughly 9.2 million square kilometers across North Africa.',
      },
      {
        id: 'gk-5',
        question: 'Which river flows through Cairo, Egypt?',
        options: ['Tigris', 'Nile', 'Amazon', 'Danube'],
        correctIndex: 1,
        explanation: 'The Nile flows northward through Egypt and passes directly through Cairo before forming its delta.',
      },
      {
        id: 'gk-6',
        question: 'In which continent is the mountain range of the Andes located?',
        options: ['North America', 'Asia', 'South America', 'Europe'],
        correctIndex: 2,
        explanation: 'The Andes run along the western coast of South America for about 7,000 kilometers.',
      },
      {
        id: 'gk-7',
        question: 'Which European city is divided between Europe and Asia by the Bosphorus Strait?',
        options: ['Athens', 'Istanbul', 'Bucharest', 'Sofia'],
        correctIndex: 1,
        explanation: 'Istanbul straddles both Europe and Asia across the narrow Bosphorus Strait.',
      },
      {
        id: 'gk-8',
        question: 'What is the smallest independent country in the world by land area?',
        options: ['Monaco', 'San Marino', 'Vatican City', 'Malta'],
        correctIndex: 2,
        explanation: 'Vatican City covers just 0.49 square kilometers inside Rome, Italy.',
      },
      {
        id: 'gk-9',
        question: 'Which currency is used in Japan?',
        options: ['Won', 'Yuan', 'Yen', 'Baht'],
        correctIndex: 2,
        explanation: 'The Japanese Yen (JPY) has been Japan’s official currency since 1871.',
      },
      {
        id: 'gk-10',
        question: 'Mount Everest sits on the border between Nepal and which country?',
        options: ['India', 'Bhutan', 'China', 'Pakistan'],
        correctIndex: 2,
        explanation: 'Mount Everest lies on the Himalayan crest between Nepal and the Tibet Autonomous Region of China.',
      },
    ],
  },
  {
    id: 'quiz-science',
    title: 'Science, Space & Modern Tech',
    titleBn: 'বিজ্ঞান, মহাকাশ ও প্রযুক্তি',
    category: 'Science & Tech',
    difficulty: 'Medium',
    estimatedMinutes: 3,
    description: 'Explore physics, human biology, planetary astronomy, and everyday computing fundamentals.',
    questions: [
      {
        id: 'sci-1',
        question: 'Which planet in our solar system has the highest average surface temperature?',
        options: ['Mercury', 'Venus', 'Mars', 'Jupiter'],
        correctIndex: 1,
        explanation: 'Venus has a thick carbon dioxide atmosphere causing a runaway greenhouse effect over 460°C.',
      },
      {
        id: 'sci-2',
        question: 'What does HTTP stand for on the World Wide Web?',
        options: [
          'HyperText Transfer Protocol',
          'High Transmission Text Path',
          'Host Terminal Transport Process',
          'Hyperlink Tracking Tool',
        ],
        correctIndex: 0,
        explanation: 'HTTP stands for HyperText Transfer Protocol, the foundation of data communication on the web.',
      },
      {
        id: 'sci-3',
        question: 'Which gas makes up roughly 78% of Earth’s atmosphere?',
        options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon'],
        correctIndex: 2,
        explanation: 'Earth’s dry air is approximately 78% nitrogen, 21% oxygen, and 1% other gases.',
      },
      {
        id: 'sci-4',
        question: 'What is the chemical symbol for Gold on the periodic table?',
        options: ['Gd', 'Ag', 'Au', 'Go'],
        correctIndex: 2,
        explanation: 'Au comes from the Latin word for gold, "aurum".',
      },
      {
        id: 'sci-5',
        question: 'Which part of a plant cell performs photosynthesis?',
        options: ['Mitochondria', 'Chloroplast', 'Nucleus', 'Ribosome'],
        correctIndex: 1,
        explanation: 'Chloroplasts contain chlorophyll, which captures sunlight to convert water and CO2 into glucose.',
      },
      {
        id: 'sci-6',
        question: 'How many bits are in a single byte?',
        options: ['4 bits', '8 bits', '16 bits', '32 bits'],
        correctIndex: 1,
        explanation: 'One standard byte equals 8 binary bits, capable of representing 256 distinct values.',
      },
      {
        id: 'sci-7',
        question: 'What is the approximate speed of light in a vacuum?',
        options: ['30,000 km/s', '150,000 km/s', '300,000 km/s', '1,000,000 km/s'],
        correctIndex: 2,
        explanation: 'Light travels at 299,792 kilometers per second in a vacuum—roughly 300,000 km/s.',
      },
      {
        id: 'sci-8',
        question: 'Which human organ produces insulin to regulate blood sugar?',
        options: ['Liver', 'Kidney', 'Pancreas', 'Spleen'],
        correctIndex: 2,
        explanation: 'Beta cells inside the pancreas release insulin to help cells absorb glucose from blood.',
      },
      {
        id: 'sci-9',
        question: 'What type of energy is stored in a stretched rubber band?',
        options: ['Kinetic energy', 'Elastic potential energy', 'Thermal energy', 'Nuclear energy'],
        correctIndex: 1,
        explanation: 'Stretching a rubber band stores elastic potential energy that converts to motion when released.',
      },
      {
        id: 'sci-10',
        question: 'Which protocol encrypts traffic between your browser and a secure HTTPS website?',
        options: ['FTP', 'TLS / SSL', 'SMTP', 'DHCP'],
        correctIndex: 1,
        explanation: 'Transport Layer Security (TLS) encrypts HTTPS web requests so third parties cannot read them.',
      },
    ],
  },
  {
    id: 'quiz-math',
    title: 'Quick Math & Logic Riddles',
    titleBn: 'দ্রুত গণিত ও যুক্তির ধাঁধা',
    category: 'Logic & Math',
    difficulty: 'Mixed',
    estimatedMinutes: 3,
    description: 'Mental arithmetic, number sequences, probability, and clever pattern puzzles.',
    questions: [
      {
        id: 'math-1',
        question: 'What comes next in the Fibonacci-style sequence: 2, 3, 5, 8, 13, ...?',
        options: ['18', '20', '21', '24'],
        correctIndex: 2,
        explanation: 'Each number is the sum of the previous two: 8 + 13 = 21.',
      },
      {
        id: 'math-2',
        question: 'If a shirt costs $40 and is discounted by 25%, what is the sale price?',
        options: ['$25', '$30', '$32', '$35'],
        correctIndex: 1,
        explanation: '25% of $40 is $10, so $40 minus $10 leaves $30.',
      },
      {
        id: 'math-3',
        question: 'What is the only even prime number?',
        options: ['0', '2', '4', '6'],
        correctIndex: 1,
        explanation: '2 is divisible only by 1 and itself; every other even integer is divisible by 2.',
      },
      {
        id: 'math-4',
        question: 'A train travels at 90 km/h. How far does it travel in 40 minutes?',
        options: ['45 km', '55 km', '60 km', '75 km'],
        correctIndex: 2,
        explanation: '40 minutes is 2/3 of an hour, and 90 × (2/3) = 60 kilometers.',
      },
      {
        id: 'math-5',
        question: 'What is the sum of the interior angles of any triangle?',
        options: ['90°', '180°', '270°', '360°'],
        correctIndex: 1,
        explanation: 'In Euclidean geometry, the three interior angles of every triangle always add up to 180°.',
      },
      {
        id: 'math-6',
        question: 'If you roll a fair 6-sided die, what is the probability of getting an even number?',
        options: ['1/6', '1/3', '1/2', '2/3'],
        correctIndex: 2,
        explanation: 'There are 3 even outcomes (2, 4, 6) out of 6 total outcomes, which simplifies to 1/2.',
      },
      {
        id: 'math-7',
        question: 'Solve for x: 3x + 7 = 22',
        options: ['3', '4', '5', '6'],
        correctIndex: 2,
        explanation: 'Subtract 7 from both sides to get 3x = 15, then divide by 3 to find x = 5.',
      },
      {
        id: 'math-8',
        question: 'Which fraction is the largest?',
        options: ['3/5', '5/8', '7/12', '1/2'],
        correctIndex: 1,
        explanation: 'Converting to decimals: 5/8 = 0.625, 3/5 = 0.60, 7/12 ≈ 0.583, and 1/2 = 0.50.',
      },
      {
        id: 'math-9',
        question: 'How many minutes are there in 3.5 hours?',
        options: ['180', '195', '210', '225'],
        correctIndex: 2,
        explanation: '3 hours = 180 minutes, plus 0.5 hours (30 minutes) equals 210 minutes.',
      },
      {
        id: 'math-10',
        question: 'A square garden has a perimeter of 48 meters. What is its area?',
        options: ['64 m²', '96 m²', '144 m²', '192 m²'],
        correctIndex: 2,
        explanation: 'Each side is 48 ÷ 4 = 12 meters, so the area is 12 × 12 = 144 square meters.',
      },
    ],
  },
  {
    id: 'quiz-heritage',
    title: 'Bangladesh & South Asian Heritage',
    titleBn: 'বাংলাদেশ ও ঐতিহ্য কুইজ',
    category: 'Culture & Heritage',
    difficulty: 'Easy',
    estimatedMinutes: 3,
    description: 'Rivers, UNESCO sites, literature, and landmark moments across Bengal and South Asia.',
    questions: [
      {
        id: 'her-1',
        question: 'Which mangrove forest in Bangladesh is a UNESCO World Heritage Site and the largest in the world?',
        options: ['Lawachara', 'Sundarbans', 'Ratargul', 'Bhawal'],
        correctIndex: 1,
        explanation: 'The Sundarbans spans the coastal delta of Bangladesh and India and is famed for Royal Bengal Tigers.',
      },
      {
        id: 'her-2',
        question: 'On which date is International Mother Language Day observed globally in honor of the 1952 Bengali Language Movement?',
        options: ['16 December', '26 March', '21 February', '14 April'],
        correctIndex: 2,
        explanation: 'UNESCO proclaimed 21 February as International Mother Language Day in 1999.',
      },
      {
        id: 'her-3',
        question: 'Which river is known as the Padma once the Ganges enters Bangladesh?',
        options: ['Jamuna', 'Meghna', 'Padma', 'Teesta'],
        correctIndex: 2,
        explanation: 'The main distributary of the Ganges is called the Padma upon entering Bangladesh.',
      },
      {
        id: 'her-4',
        question: 'Who designed the National Parliament Building (Jatiya Sangsad Bhaban) in Dhaka?',
        options: ['Muzharul Islam', 'Louis Kahn', 'Fazlur Rahman Khan', 'Zaha Hadid'],
        correctIndex: 1,
        explanation: 'Architect Louis I. Kahn designed the iconic concrete and marble Parliament complex in Dhaka.',
      },
      {
        id: 'her-5',
        question: 'Which traditional woven muslin fabric from Dhaka earned UNESCO Intangible Cultural Heritage recognition?',
        options: ['Katan', 'Jamdani', 'Khadi', 'Endi Silk'],
        correctIndex: 1,
        explanation: 'Traditional Jamdani weaving in Dhaka was inscribed by UNESCO in 2013.',
      },
      {
        id: 'her-6',
        question: 'Which ancient Buddhist monastery ruin in Naogaon, Bangladesh is a UNESCO World Heritage Site?',
        options: ['Mahasthangarh', 'Somapura Mahavihara (Paharpur)', 'Mainamati', 'Kantajew'],
        correctIndex: 1,
        explanation: 'Somapura Mahavihara at Paharpur dates back to the 8th-century Pala Empire.',
      },
      {
        id: 'her-7',
        question: 'Who wrote the national anthem of Bangladesh, "Amar Shonar Bangla"?',
        options: ['Kazi Nazrul Islam', 'Rabindranath Tagore', 'Jibanananda Das', 'Michael Madhusudan Dutt'],
        correctIndex: 1,
        explanation: 'Nobel laureate Rabindranath Tagore wrote the lyrics and composed the melody in 1905.',
      },
      {
        id: 'her-8',
        question: 'Which district of Bangladesh is famous for its unbroken natural sea beach at Cox’s Bazar?',
        options: ['Chattogram', 'Cox’s Bazar', 'Khulna', 'Barishal'],
        correctIndex: 1,
        explanation: 'Cox’s Bazar stretches roughly 120 km along the Bay of Bengal.',
      },
      {
        id: 'her-9',
        question: 'What is the traditional Bengali New Year festival celebrated on 14 April called?',
        options: ['Nabanna', 'Pahela Baishakh', 'Boshonto Utshob', 'Poush Mela'],
        correctIndex: 1,
        explanation: 'Pahela Baishakh marks the first day of the Bengali calendar with music, fairs, and Mangol Shobhajatra.',
      },
      {
        id: 'her-10',
        question: 'Which iconic Bangladeshi engineer pioneered the tubular structural system used in modern skyscrapers?',
        options: ['Jamal Nazrul Islam', 'Fazlur Rahman Khan', 'Muhammad Qudrat-i-Khuda', 'Satyendra Nath Bose'],
        correctIndex: 1,
        explanation: 'Dr. Fazlur Rahman Khan designed the Willis (Sears) Tower and John Hancock Center structural systems.',
      },
    ],
  },
];
