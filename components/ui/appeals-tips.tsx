import React from 'react';
import { InfoTooltip } from './info-tooltip';
import { AlertCircle, CheckCircle, Target, Calculator } from 'lucide-react';

type SubjectType = 'core' | 'science' | 'language' | 'humanities' | 'business' | 'practical';
type TipCategory = 'verification' | 'strategy' | 'realistic' | 'encouragement';

interface AppealsTipsProps {
  subjectName: string;
  subjectType: SubjectType;
  rawMarksNeeded: number;
  currentGrade: string;
  targetGrade: string;
  level: 'HL' | 'OL';
  finalMark: number;
  total: number;
}

interface Tip {
  id: string;
  category: TipCategory;
  icon: React.ReactNode;
  title: string;
  content: string;
  priority: number;
}

function getSubjectType(subjectName: string): SubjectType {
  const subjectMap: Record<string, SubjectType> = {
    'Irish': 'core',
    'English': 'core', 
    'Mathematics': 'core',
    'Applied Mathematics': 'science',
    'Physics': 'science',
    'Chemistry': 'science',
    'Biology': 'science',
    'Agricultural Science': 'science',
    'Computer Science': 'science',
    'Accounting': 'business',
    'Business': 'business',
    'Economics': 'business',
    'History': 'humanities',
    'Geography': 'humanities',
    'Classical Studies': 'humanities',
    'Religious Education': 'humanities',
    'Politics & Society': 'humanities',
    'French': 'language',
    'German': 'language',
    'Spanish': 'language',
    'Italian': 'language',
    'Polish': 'language',
    'Mandarin Chinese': 'language',
    'Japanese': 'language',
    'Russian': 'language',
    'Arabic': 'language',
    'Latin': 'language',
    'Ancient Greek': 'language',
    'Art': 'practical',
    'Music': 'practical',
    'Design & Communication Graphics': 'practical',
    'Engineering': 'practical',
    'Construction Studies': 'practical',
    'Home Economics': 'practical',
    'Physical Education': 'practical',
  };
  
  return subjectMap[subjectName] || 'practical';
}

function generateTips(props: AppealsTipsProps): Tip[] {
  const { subjectName, rawMarksNeeded, currentGrade, targetGrade, level, finalMark, total } = props;
  const subjectType = getSubjectType(subjectName);
  const percentage = (finalMark / total) * 100;
  const tips: Tip[] = [];

  // Verification tips based on marks needed
  if (rawMarksNeeded === 1) {
    tips.push({
      id: 'single-mark',
      category: 'verification',
      icon: <Calculator className="h-4 w-4" />,
      title: 'Single Mark Check',
      content: 'You only need 1 mark! Check for simple addition errors or a single question that might have been marked too harshly.',
      priority: 1
    });
  }

  if (rawMarksNeeded >= 2 && rawMarksNeeded <= 3) {
    tips.push({
      id: 'check-addition',
      category: 'verification',
      icon: <Calculator className="h-4 w-4" />,
      title: 'Check Mark Addition',
      content: 'With only a few marks needed, double-check that the examiner added up all your marks correctly. Simple arithmetic errors do happen.',
      priority: 1
    });
  }

  if (rawMarksNeeded >= 4 && rawMarksNeeded <= 7) {
    tips.push({
      id: 'missed-questions',
      category: 'verification', 
      icon: <AlertCircle className="h-4 w-4" />,
      title: 'Look for Missed Questions',
      content: 'Check if the examiner missed marking any questions entirely. This is more common than you might think, especially on multi-page exams.',
      priority: 1
    });
  }

  if (rawMarksNeeded >= 8 && rawMarksNeeded <= 12) {
    tips.push({
      id: 'moderate-challenge',
      category: 'realistic',
      icon: <Target className="h-4 w-4" />,
      title: 'Moderate Challenge',
      content: `${rawMarksNeeded} marks requires finding several marking errors. Focus on your strongest cases where you feel marking was clearly wrong.`,
      priority: 1
    });
  }

  if (rawMarksNeeded > 15) {
    tips.push({
      id: 'realistic-expectations',
      category: 'realistic',
      icon: <Target className="h-4 w-4" />,
      title: 'Consider Realistic Goals',
      content: 'Finding 15+ marks through appeals is very challenging. Consider if a lower target grade might be more achievable, or focus on your absolute strongest cases.',
      priority: 1
    });
  }

  // Subject-specific tips
  switch (subjectType) {
    case 'core':
      if (subjectName === 'Mathematics') {
        tips.push({
          id: 'math-method-marks',
          category: 'strategy',
          icon: <CheckCircle className="h-4 w-4" />,
          title: 'Method Marks in Maths',
          content: 'Focus on questions where you used correct methods but made calculation errors. Method marks are often awarded even with wrong final answers.',
          priority: 2
        });
      }
      if (subjectName === 'English') {
        tips.push({
          id: 'english-interpretation',
          category: 'strategy',
          icon: <CheckCircle className="h-4 w-4" />,
          title: 'Essay Interpretation',
          content: 'English marking can be subjective. Focus on essays where you feel your interpretation was valid but marked harshly.',
          priority: 2
        });
      }
      break;

    case 'science':
      tips.push({
        id: 'science-partial-credit',
        category: 'strategy',
        icon: <CheckCircle className="h-4 w-4" />,
        title: 'Partial Credit for Science',
        content: 'Look for questions where you showed understanding but made minor errors. Science subjects often award partial marks for correct reasoning.',
        priority: 2
      });
      break;

    case 'language':
      tips.push({
        id: 'language-communication',
        category: 'strategy',
        icon: <CheckCircle className="h-4 w-4" />,
        title: 'Communication Over Perfection',
        content: 'Language exams prioritize communication. Focus on sections where you conveyed meaning clearly despite minor grammatical errors.',
        priority: 2
      });
      break;

    case 'humanities':
      tips.push({
        id: 'humanities-arguments',
        category: 'strategy',
        icon: <CheckCircle className="h-4 w-4" />,
        title: 'Valid Arguments',
        content: 'Humanities subjects value well-reasoned arguments. Focus on essays where you made valid points that may have been undervalued.',
        priority: 2
      });
      break;

    case 'business':
      tips.push({
        id: 'business-application',
        category: 'strategy',
        icon: <CheckCircle className="h-4 w-4" />,
        title: 'Real-World Application',
        content: 'Business subjects reward practical application. Look for questions where you applied theory correctly to real scenarios.',
        priority: 2
      });
      break;

    case 'practical':
      tips.push({
        id: 'practical-process',
        category: 'strategy',
        icon: <CheckCircle className="h-4 w-4" />,
        title: 'Process Over Product',
        content: 'Practical subjects often award marks for process and technique. Focus on demonstrating your working methods and creative process.',
        priority: 2
      });
      break;
  }

  // Encouragement based on proximity to target
  if (rawMarksNeeded <= 5) {
    tips.push({
      id: 'close-success',
      category: 'encouragement',
      icon: <Target className="h-4 w-4" />,
      title: 'High Success Probability',
      content: `You're very close to ${targetGrade}! Appeals for small mark differences have good success rates.`,
      priority: 1
    });
  }

  if (rawMarksNeeded >= 6 && rawMarksNeeded <= 10) {
    tips.push({
      id: 'moderate-success',
      category: 'encouragement',
      icon: <Target className="h-4 w-4" />,
      title: 'Moderate Success Chance',
      content: `${rawMarksNeeded} marks is achievable through appeals. Focus on your strongest cases for additional marks.`,
      priority: 2
    });
  }

  // Level-specific tips
  if (level === 'HL' && percentage < 60) {
    tips.push({
      id: 'hl-difficulty',
      category: 'realistic',
      icon: <AlertCircle className="h-4 w-4" />,
      title: 'Higher Level Consideration',
      content: 'Higher Level papers are more challenging. Consider if the marking reflects the increased difficulty appropriately.',
      priority: 3
    });
  }

  // Process tips
  if (rawMarksNeeded > 0) {
    tips.push({
      id: 'appeals-process',
      category: 'verification',
      icon: <AlertCircle className="h-4 w-4" />,
      title: 'Appeals Process',
      content: 'Remember: appeals cost €40 per subject and must be submitted by the deadline. Only appeal if you have specific concerns about marking.',
      priority: 5
    });
  }

  // General tips that always apply
  tips.push({
    id: 'general-harsh-marking',
    category: 'strategy',
    icon: <CheckCircle className="h-4 w-4" />,
    title: 'Focus on Harsh Marking',
    content: 'Look for questions where you feel the marking was too strict compared to the marking scheme.',
    priority: 3
  });

  tips.push({
    id: 'general-partial-credit',
    category: 'strategy', 
    icon: <CheckCircle className="h-4 w-4" />,
    title: 'Partial Credit Opportunities',
    content: 'Find answers that show understanding but received no marks - these often have the best appeal potential.',
    priority: 3
  });

  tips.push({
    id: 'general-method-marks',
    category: 'strategy',
    icon: <CheckCircle className="h-4 w-4" />,
    title: 'Valid Methods',
    content: 'Check if you used valid alternative methods that may not have been recognized by the examiner.',
    priority: 4
  });

  return tips.sort((a, b) => a.priority - b.priority);
}

function getCategoryColor(category: TipCategory): string {
  switch (category) {
    case 'verification': return 'border-yellow-800/30 bg-yellow-950/30 text-yellow-300';
    case 'strategy': return 'border-blue-800/30 bg-blue-950/30 text-blue-300';
    case 'realistic': return 'border-orange-800/30 bg-orange-950/30 text-orange-300';
    case 'encouragement': return 'border-green-800/30 bg-green-950/30 text-green-300';
    default: return 'border-slate-800/30 bg-slate-950/30 text-slate-300';
  }
}

function getCategoryLabel(category: TipCategory): string {
  switch (category) {
    case 'verification': return 'Verification';
    case 'strategy': return 'Strategy';
    case 'realistic': return 'Reality Check';
    case 'encouragement': return 'Encouragement';
    default: return 'General';
  }
}

export function AppealsTips(props: AppealsTipsProps) {
  const allTips = generateTips(props);
  // Show max 5 tips, prioritizing the most relevant ones
  const tips = allTips.slice(0, 5);
  
  if (tips.length === 0) return null;

  return (
    <div className="rounded-xl bg-slate-950/40 border border-slate-800 p-4">
      <div className="flex items-center gap-2 mb-4">
        <InfoTooltip 
          content="Personalized tips based on your subject and how many marks you need to find"
          position="top"
        >
          <h4 className="font-medium text-slate-200 flex items-center gap-2 cursor-help">
            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
            Personalized Appeal Tips
          </h4>
        </InfoTooltip>
      </div>
      
      <div className="grid gap-3">
        {tips.map((tip) => (
          <div
            key={tip.id}
            className={`rounded-lg border p-3 ${getCategoryColor(tip.category)}`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                {tip.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h5 className="font-medium text-sm">{tip.title}</h5>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800/50 text-slate-400">
                    {getCategoryLabel(tip.category)}
                  </span>
                </div>
                <p className="text-sm opacity-90 leading-relaxed">
                  {tip.content}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}