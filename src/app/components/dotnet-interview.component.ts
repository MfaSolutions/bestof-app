import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit, PLATFORM_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ActiveInterview,
  CompletedInterview,
  InterviewConfiguration,
  InterviewDifficulty,
  InterviewEvaluation,
  InterviewMode,
  InterviewQuestion,
  InterviewTopic,
  INTERVIEW_TOPICS
} from '../models/interview.model';
import { InterviewService } from '../services/interview.service';

type InterviewScreen = 'dashboard' | 'configuration' | 'interview' | 'results';

interface InterviewModeOption {
  id: InterviewMode;
  name: string;
  description: string;
  icon: string;
}

interface SkillProgress {
  name: string;
  score: number;
}

@Component({
  selector: 'app-dotnet-interview',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dotnet-interview.component.html',
  styleUrl: './dotnet-interview.component.scss'
})
export class DotnetInterviewComponent implements OnInit, OnDestroy {
  readonly topics = INTERVIEW_TOPICS;
  readonly difficultyOptions: InterviewDifficulty[] = ['Intermédiaire', 'Senior', 'Expert'];
  readonly durations = [15, 30, 45, 60];
  readonly modeOptions: InterviewModeOption[] = [
    { id: 'complete', name: 'Entretien complet', description: 'Un parcours équilibré sur plusieurs thèmes.', icon: '◈' },
    { id: 'deep-dive', name: 'Approfondissement', description: 'Concentrez-vous sur les thèmes sélectionnés.', icon: '⌕' },
    { id: 'live-coding', name: 'Live coding', description: 'Résolvez des défis de programmation.', icon: '⌘' },
    { id: 'system-design', name: 'System design', description: 'Concevez une architecture adaptée.', icon: '▦' },
    { id: 'tech-lead', name: 'Tech lead', description: 'Leadership, décisions et mentorat.', icon: '♧' }
  ];

  configuration: InterviewConfiguration = {
    position: 'Senior .NET Developer',
    difficulty: 'Senior',
    durationMinutes: 45,
    mode: 'complete',
    topics: [...INTERVIEW_TOPICS],
    questionCount: 5
  };
  screen: InterviewScreen = 'dashboard';
  activeInterview: ActiveInterview | null = null;
  pendingInterview: ActiveInterview | null = null;
  completedInterviews: CompletedInterview[] = [];
  storageMessage = '';
  completionMessage = '';
  isBrowser: boolean;

  private timerId: ReturnType<typeof setInterval> | null = null;
  private readonly activeStorageKey = 'dotnet-interview-active-v1';
  private readonly historyStorageKey = 'dotnet-interview-history-v1';

  constructor(
    private readonly interviewService: InterviewService,
    @Inject(PLATFORM_ID) platformId: object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) {
      return;
    }

    this.completedInterviews = this.readStorage(
      this.historyStorageKey,
      (value): value is CompletedInterview[] => this.isCompletedInterviewList(value)
    ) ?? [];
    this.pendingInterview = this.readStorage(
      this.activeStorageKey,
      (value): value is ActiveInterview => this.isActiveInterview(value)
    ) ?? null;
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  get availableQuestionCount(): number {
    return this.interviewService.getAvailableQuestions(this.configuration).length;
  }

  get questionCountOptions(): number[] {
    const available = this.availableQuestionCount;
    const options = [1, 2, 3, 5, 8, 10, 15].filter(count => count <= available);
    if (available > 0 && !options.includes(available)) {
      options.push(available);
      options.sort((left, right) => left - right);
    }
    return options;
  }

  get activeQuestion(): InterviewQuestion | null {
    return this.activeInterview?.questions[this.activeInterview.currentIndex] ?? null;
  }

  get latestEvaluation(): InterviewEvaluation | null {
    if (!this.activeInterview || this.activeInterview.phase !== 'feedback') {
      return null;
    }
    return this.activeInterview.answers[this.activeInterview.answers.length - 1] ?? null;
  }

  get interviewProgress(): number {
    if (!this.activeInterview || this.activeInterview.questions.length === 0) {
      return 0;
    }
    return Math.round((this.activeInterview.answers.length / this.activeInterview.questions.length) * 100);
  }

  get remainingTime(): string {
    if (!this.activeInterview) {
      return '00:00';
    }
    const minutes = Math.floor(this.activeInterview.secondsRemaining / 60);
    const seconds = this.activeInterview.secondsRemaining % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  get answeredQuestionCount(): number {
    return this.completedInterviews.reduce(
      (total, interview) => total + interview.answers.filter(answer => answer.answer.trim().length > 0).length,
      0
    );
  }

  get averageScore(): number {
    if (this.completedInterviews.length === 0) {
      return 0;
    }
    return Math.round(
      this.completedInterviews.reduce((total, interview) => total + interview.score, 0) /
        this.completedInterviews.length
    );
  }

  get bestScore(): number {
    return this.completedInterviews.reduce((best, interview) => Math.max(best, interview.score), 0);
  }

  get skillProgress(): SkillProgress[] {
    return this.topics.map(topic => {
      const scores = this.completedInterviews
        .flatMap(interview => interview.answers)
        .filter(answer => answer.topic === topic)
        .map(answer => answer.score);
      return {
        name: topic,
        score: scores.length
          ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length)
          : 0
      };
    });
  }

  get recentInterviews(): CompletedInterview[] {
    return this.completedInterviews.slice(0, 3);
  }

  get currentInterviewScore(): number {
    const answers = this.activeInterview?.answers ?? [];
    if (answers.length === 0) {
      return 0;
    }
    return Math.round(answers.reduce((total, answer) => total + answer.score, 0) / answers.length);
  }

  get answeredInCurrentInterview(): number {
    return (this.activeInterview?.answers ?? []).filter(answer => answer.answer.trim().length > 0).length;
  }

  get currentInterviewStrengths(): string[] {
    return this.topics.filter(topic => {
      const scores = (this.activeInterview?.answers ?? [])
        .filter(answer => answer.topic === topic)
        .map(answer => answer.score);
      return scores.length > 0 && scores.reduce((total, score) => total + score, 0) / scores.length >= 70;
    });
  }

  get currentInterviewWeaknesses(): string[] {
    return this.topics.filter(topic => {
      const scores = (this.activeInterview?.answers ?? [])
        .filter(answer => answer.topic === topic)
        .map(answer => answer.score);
      return scores.length > 0 && scores.reduce((total, score) => total + score, 0) / scores.length < 70;
    });
  }

  openConfiguration(): void {
    this.storageMessage = '';
    this.screen = 'configuration';
  }

  chooseMode(mode: InterviewMode): void {
    this.changeMode(mode);
    this.openConfiguration();
  }

  changeMode(mode: InterviewMode): void {
    this.configuration.mode = mode;
    this.onConfigurationChange();
  }

  backToDashboard(): void {
    if (this.screen === 'interview' && this.activeInterview) {
      this.pendingInterview = this.activeInterview;
      this.persistActiveInterview();
    }
    this.stopTimer();
    this.screen = 'dashboard';
  }

  onConfigurationChange(): void {
    const available = this.availableQuestionCount;
    if (available > 0 && this.configuration.questionCount > available) {
      this.configuration.questionCount = available;
    }
  }

  toggleTopic(topic: InterviewTopic, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const selected = this.configuration.topics.includes(topic);
    if (checked && !selected) {
      this.configuration.topics = [...this.configuration.topics, topic];
    } else if (!checked && selected && this.configuration.topics.length > 1) {
      this.configuration.topics = this.configuration.topics.filter(item => item !== topic);
    }
    this.onConfigurationChange();
  }

  startInterview(): void {
    const position = this.configuration.position.trim();
    if (!position || this.configuration.topics.length === 0) {
      return;
    }

    const questions = this.interviewService.createQuestionSet({
      ...this.configuration,
      position
    });
    if (questions.length === 0) {
      this.storageMessage = 'Aucune question ne correspond à ces critères. Essayez un autre niveau ou un autre thème.';
      return;
    }

    this.configuration.position = position;
    this.activeInterview = {
      configuration: { ...this.configuration, topics: [...this.configuration.topics] },
      questions,
      currentIndex: 0,
      secondsRemaining: this.configuration.durationMinutes * 60,
      answers: [],
      phase: 'question',
      currentAnswer: '',
      startedAt: new Date().toISOString()
    };
    this.pendingInterview = null;
    this.completionMessage = '';
    this.storageMessage = '';
    this.screen = 'interview';
    this.persistActiveInterview();
    this.startTimer();
  }

  resumeInterview(): void {
    if (!this.pendingInterview) {
      return;
    }
    this.activeInterview = this.pendingInterview;
    this.pendingInterview = null;
    this.screen = 'interview';
    this.storageMessage = '';
    this.startTimer();
  }

  abandonSavedInterview(): void {
    this.pendingInterview = null;
    this.removeActiveInterview();
  }

  submitAnswer(): void {
    const question = this.activeQuestion;
    const interview = this.activeInterview;
    if (!question || !interview || interview.phase !== 'question' || !interview.currentAnswer.trim()) {
      return;
    }

    interview.answers.push(this.interviewService.evaluate(question, interview.currentAnswer.trim()));
    interview.phase = 'feedback';
    this.persistActiveInterview();
  }

  saveAnswerDraft(answer: string): void {
    if (this.activeInterview?.phase === 'question') {
      this.activeInterview.currentAnswer = answer;
      this.persistActiveInterview();
    }
  }

  skipQuestion(): void {
    const question = this.activeQuestion;
    const interview = this.activeInterview;
    if (!question || !interview || interview.phase !== 'question') {
      return;
    }

    interview.answers.push(this.interviewService.createSkippedEvaluation(question));
    this.advanceQuestion();
  }

  continueInterview(): void {
    if (this.activeInterview?.phase === 'feedback') {
      this.advanceQuestion();
    }
  }

  finishInterview(reason: 'completed' | 'timeout' = 'completed'): void {
    const interview = this.activeInterview;
    if (!interview) {
      return;
    }

    this.stopTimer();
    this.completionMessage = reason === 'timeout'
      ? 'Le temps est écoulé. Voici le bilan des réponses enregistrées.'
      : 'Entretien terminé. Voici votre bilan.';
    const record: CompletedInterview = {
      completedAt: new Date().toISOString(),
      position: interview.configuration.position,
      mode: interview.configuration.mode,
      topics: [...interview.configuration.topics],
      questionCount: interview.answers.length,
      score: this.currentInterviewScore,
      answers: [...interview.answers]
    };
    this.completedInterviews = [record, ...this.completedInterviews].slice(0, 50);
    this.persistHistory();
    this.removeActiveInterview();
    this.pendingInterview = null;
    this.screen = 'results';
  }

  startAnotherInterview(): void {
    this.activeInterview = null;
    this.openConfiguration();
  }

  formatDate(date: string): string {
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date inconnue';
    }
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(parsedDate);
  }

  modeName(mode: InterviewMode): string {
    return this.modeOptions.find(option => option.id === mode)?.name ?? 'Entretien';
  }

  trackByTopic(_index: number, topic: InterviewTopic): string {
    return topic;
  }

  private advanceQuestion(): void {
    const interview = this.activeInterview;
    if (!interview) {
      return;
    }
    interview.currentIndex++;
    interview.currentAnswer = '';
    interview.phase = 'question';
    if (interview.currentIndex >= interview.questions.length) {
      this.finishInterview();
      return;
    }
    this.persistActiveInterview();
  }

  private startTimer(): void {
    this.stopTimer();
    if (!this.activeInterview || this.activeInterview.secondsRemaining <= 0) {
      this.finishInterview('timeout');
      return;
    }
    this.timerId = setInterval(() => {
      const interview = this.activeInterview;
      if (!interview) {
        this.stopTimer();
        return;
      }
      interview.secondsRemaining = Math.max(0, interview.secondsRemaining - 1);
      if (interview.secondsRemaining === 0) {
        this.finishInterview('timeout');
      } else if (interview.secondsRemaining % 5 === 0) {
        this.persistActiveInterview();
      }
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private persistActiveInterview(): void {
    if (!this.isBrowser || !this.activeInterview) {
      return;
    }
    this.writeStorage(this.activeStorageKey, this.activeInterview);
  }

  private persistHistory(): void {
    if (!this.isBrowser) {
      return;
    }
    this.writeStorage(this.historyStorageKey, this.completedInterviews);
  }

  private removeActiveInterview(): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      localStorage.removeItem(this.activeStorageKey);
    } catch {
      this.storageMessage = 'La session est terminée, mais son état local n’a pas pu être supprimé.';
    }
  }

  private writeStorage(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      this.storageMessage = '';
    } catch {
      this.storageMessage = 'La sauvegarde locale a échoué. Votre progression pourrait ne pas être conservée.';
    }
  }

  private readStorage<T>(key: string, isValid: (value: unknown) => value is T): T | undefined {
    let rawValue: string | null;
    try {
      rawValue = localStorage.getItem(key);
    } catch {
      this.storageMessage = 'Le stockage local est inaccessible dans ce navigateur.';
      return undefined;
    }
    if (!rawValue) {
      return undefined;
    }

    let value: unknown;
    try {
      value = JSON.parse(rawValue);
    } catch {
      this.storageMessage = 'Une donnée enregistrée est illisible et n’a pas été chargée.';
      return undefined;
    }
    if (!isValid(value)) {
      this.storageMessage = 'Une donnée enregistrée est invalide et n’a pas été chargée.';
      return undefined;
    }
    return value;
  }

  private isCompletedInterviewList(value: unknown): value is CompletedInterview[] {
    return Array.isArray(value) && value.every(item => this.isCompletedInterview(item));
  }

  private isCompletedInterview(value: unknown): value is CompletedInterview {
    if (!this.isRecord(value)) {
      return false;
    }
    return typeof value['completedAt'] === 'string' &&
      typeof value['position'] === 'string' &&
      this.isInterviewMode(value['mode']) &&
      this.isNonNegativeInteger(value['questionCount']) &&
      this.isScore(value['score']) &&
      Array.isArray(value['topics']) &&
      value['topics'].every(topic => this.isTopic(topic)) &&
      Array.isArray(value['answers']) &&
      value['answers'].every(answer => this.isInterviewEvaluation(answer));
  }

  private isActiveInterview(value: unknown): value is ActiveInterview {
    if (!this.isRecord(value)) {
      return false;
    }
    const configuration = value['configuration'];
    return this.isRecord(configuration) &&
      typeof configuration['position'] === 'string' &&
      this.difficultyOptions.some(level => level === configuration['difficulty']) &&
      this.isInterviewMode(configuration['mode']) &&
      [15, 30, 45, 60].some(duration => duration === configuration['durationMinutes']) &&
      Array.isArray(configuration['topics']) &&
      configuration['topics'].length > 0 &&
      configuration['topics'].every(topic => this.isTopic(topic)) &&
      this.isNonNegativeInteger(configuration['questionCount']) &&
      Array.isArray(value['questions']) &&
      value['questions'].length > 0 &&
      value['questions'].every(question => this.isInterviewQuestion(question)) &&
      this.isNonNegativeInteger(value['currentIndex']) &&
      value['currentIndex'] >= 0 &&
      value['currentIndex'] < value['questions'].length &&
      this.isNonNegativeInteger(value['secondsRemaining']) &&
      Array.isArray(value['answers']) &&
      value['answers'].every(answer => this.isInterviewEvaluation(answer)) &&
      (value['phase'] === 'question' || value['phase'] === 'feedback') &&
      typeof value['currentAnswer'] === 'string' &&
      typeof value['startedAt'] === 'string';
  }

  private isInterviewQuestion(value: unknown): value is InterviewQuestion {
    if (!this.isRecord(value)) {
      return false;
    }
    return typeof value['id'] === 'string' &&
      this.isTopic(value['topic']) &&
      typeof value['technology'] === 'string' &&
      this.difficultyOptions.some(level => level === value['difficulty']) &&
      ['general', 'live-coding', 'system-design', 'tech-lead'].some(mode => mode === value['mode']) &&
      typeof value['question'] === 'string' &&
      typeof value['context'] === 'string' &&
      typeof value['expectedAnswer'] === 'string' &&
      Array.isArray(value['keywords']) &&
      value['keywords'].every(keyword => typeof keyword === 'string') &&
      typeof value['followUpQuestion'] === 'string';
  }

  private isInterviewEvaluation(value: unknown): value is InterviewEvaluation {
    if (!this.isRecord(value)) {
      return false;
    }
    return typeof value['questionId'] === 'string' &&
      this.isTopic(value['topic']) &&
      typeof value['question'] === 'string' &&
      typeof value['answer'] === 'string' &&
      this.isScore(value['score']) &&
      Array.isArray(value['matchedKeywords']) &&
      value['matchedKeywords'].every(keyword => typeof keyword === 'string') &&
      Array.isArray(value['missingKeywords']) &&
      value['missingKeywords'].every(keyword => typeof keyword === 'string') &&
      typeof value['expectedAnswer'] === 'string' &&
      typeof value['followUpQuestion'] === 'string';
  }

  private isInterviewMode(value: unknown): value is InterviewMode {
    return this.modeOptions.some(mode => mode.id === value);
  }

  private isTopic(value: unknown): value is InterviewTopic {
    return this.topics.some(topic => topic === value);
  }

  private isScore(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
  }

  private isNonNegativeInteger(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= 0;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}
