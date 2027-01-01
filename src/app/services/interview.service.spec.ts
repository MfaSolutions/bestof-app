import { InterviewConfiguration } from '../models/interview.model';
import { InterviewService } from './interview.service';

describe('InterviewService', () => {
  let service: InterviewService;

  beforeEach(() => {
    service = new InterviewService();
  });

  it('filters deep-dive questions by selected topic and difficulty', () => {
    const configuration: InterviewConfiguration = {
      position: 'Senior .NET Developer',
      difficulty: 'Senior',
      durationMinutes: 45,
      mode: 'deep-dive',
      topics: ['C# / .NET'],
      questionCount: 10
    };

    const available = service.getAvailableQuestions(configuration);

    expect(available.length).toBeGreaterThan(0);
    expect(available.every(question => question.topic === 'C# / .NET')).toBe(true);
    expect(available.every(question => question.difficulty !== 'Expert')).toBe(true);
  });

  it('returns only challenges for the selected interview mode', () => {
    const configuration: InterviewConfiguration = {
      position: 'Senior .NET Developer',
      difficulty: 'Expert',
      durationMinutes: 30,
      mode: 'live-coding',
      topics: ['C# / .NET', 'SOLID / DDD / TDD'],
      questionCount: 3
    };

    const selected = service.createQuestionSet(configuration);

    expect(selected).toHaveLength(3);
    expect(selected.every(question => question.mode === 'live-coding')).toBe(true);
  });

  it('prioritizes higher-difficulty questions in deep-dive mode', () => {
    const selected = service.createQuestionSet({
      position: 'Senior .NET Developer',
      difficulty: 'Expert',
      durationMinutes: 45,
      mode: 'deep-dive',
      topics: ['SQL / EF Core'],
      questionCount: 1
    });

    expect(selected).toHaveLength(1);
    expect(selected[0].difficulty).toBe('Expert');
  });

  it('reports detected and missing concepts without claiming semantic evaluation', () => {
    const question = service.getAvailableQuestions({
      position: 'Senior .NET Developer',
      difficulty: 'Senior',
      durationMinutes: 45,
      mode: 'complete',
      topics: ['C# / .NET'],
      questionCount: 5
    }).find(item => item.id === 'dotnet-async');

    expect(question).toBeDefined();
    if (!question) {
      throw new Error('Expected the async question to be available.');
    }

    const evaluation = service.evaluate(
      question,
      'Task.WhenAll lance des tâches asynchrones; il faut contrôler la concurrence, utiliser CancellationToken et gérer les exceptions.'
    );

    expect(evaluation.matchedKeywords).toContain('Task.WhenAll');
    expect(evaluation.matchedKeywords).toContain('CancellationToken');
    expect(evaluation.missingKeywords).not.toContain('Task.WhenAll');
    expect(evaluation.score).toBeGreaterThan(0);
    expect(evaluation.score).toBeLessThanOrEqual(100);
  });

  it('records skipped questions with a zero score and no submitted answer', () => {
    const question = service.getAvailableQuestions({
      position: 'Senior .NET Developer',
      difficulty: 'Expert',
      durationMinutes: 45,
      mode: 'complete',
      topics: ['SQL / EF Core'],
      questionCount: 3
    })[0];

    const evaluation = service.createSkippedEvaluation(question);

    expect(evaluation.score).toBe(0);
    expect(evaluation.answer).toBe('');
    expect(evaluation.missingKeywords).toHaveLength(question.keywords.length);
  });
});
