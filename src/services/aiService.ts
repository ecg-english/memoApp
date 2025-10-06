import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.REACT_APP_OPENAI_API_KEY || '',
  dangerouslyAllowBrowser: true // 開発環境用
});

export interface AITodoItem {
  text: string;
  priority: 'low' | 'medium' | 'high';
  estimatedTime?: string;
}

export interface AICalendarEvent {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  allDay: boolean;
}

class AIService {
  /**
   * メモの内容からTo-Doリストを自動生成
   */
  async generateTodosFromMemo(memoContent: string): Promise<AITodoItem[]> {
    try {
      const prompt = `
以下のメモの内容を分析して、実行可能なTo-Doリストを作成してください。

メモ内容:
${memoContent}

要件:
1. 具体的で実行可能なタスクに分解してください
2. 各タスクの優先度（low, medium, high）を設定してください
3. 推定時間があれば記載してください
4. 最大10個のタスクにしてください
5. 必ず有効なJSON配列形式で返してください

重要: マークダウンのコードブロックは使用せず、純粋なJSON配列のみを返してください。

返答形式（例）:
[
  {
    "text": "具体的なタスク内容",
    "priority": "high",
    "estimatedTime": "30分"
  },
  {
    "text": "別のタスク内容",
    "priority": "medium"
  }
]
`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "あなたは効率的なタスク管理の専門家です。メモの内容から実行可能なTo-Doリストを作成します。"
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('AIからの応答が空です');
      }

      // JSONをパース（エラーハンドリング付き）
      try {
        // マークダウンのコードブロックを除去
        const cleanContent = content.replace(new RegExp('```json\\n?', 'g'), '').replace(new RegExp('```\\n?', 'g'), '').trim();
        const todos = JSON.parse(cleanContent);
        
        // 配列かどうかチェック
        if (!Array.isArray(todos)) {
          throw new Error('AIの応答が配列形式ではありません');
        }
        
        return todos;
      } catch (parseError) {
        console.error('JSONパースエラー:', parseError);
        console.error('AI応答内容:', content);
        
        // フォールバック: 手動でTo-Doを生成
        return this.generateFallbackTodos(memoContent);
      }
    } catch (error) {
      console.error('AI To-Do生成エラー:', error);
      throw new Error('To-Doリストの生成に失敗しました');
    }
  }

  /**
   * To-Doをさらに細分化
   */
  async refineTodo(todoText: string): Promise<AITodoItem[]> {
    try {
      const prompt = `
以下のタスクをより具体的で実行可能なサブタスクに細分化してください。

タスク: ${todoText}

要件:
1. 3-7個のサブタスクに分解してください
2. 各サブタスクは30分以内で完了できる程度にしてください
3. 優先度を設定してください
4. JSON形式で返してください

返答形式:
[
  {
    "text": "具体的なサブタスク",
    "priority": "high|medium|low",
    "estimatedTime": "15分"
  }
]
`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "あなたはタスク分解の専門家です。大きなタスクを小さな実行可能なタスクに分解します。"
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 800
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('AIからの応答が空です');
      }

      // JSONをパース（エラーハンドリング付き）
      try {
        const cleanContent = content.replace(new RegExp('```json\\n?', 'g'), '').replace(new RegExp('```\\n?', 'g'), '').trim();
        const refinedTodos = JSON.parse(cleanContent);
        
        if (!Array.isArray(refinedTodos)) {
          throw new Error('AIの応答が配列形式ではありません');
        }
        
        return refinedTodos;
      } catch (parseError) {
        console.error('JSONパースエラー:', parseError);
        console.error('AI応答内容:', content);
        
        // フォールバック: 手動で細分化
        return this.generateFallbackRefinedTodos(todoText);
      }
    } catch (error) {
      console.error('AI To-Do細分化エラー:', error);
      throw new Error('To-Doの細分化に失敗しました');
    }
  }

  /**
   * To-Doからカレンダーイベントを生成
   */
  async generateCalendarEventFromTodo(todoText: string, memoContent: string): Promise<AICalendarEvent> {
    try {
      const prompt = `
以下のTo-Doとメモの内容を基に、カレンダーイベントを作成してください。

To-Do: ${todoText}
メモ内容: ${memoContent}

要件:
1. 適切なタイトルと説明を作成してください
2. 推定時間を基に開始時刻と終了時刻を設定してください
3. 今日から1週間以内の適切な日時を提案してください
4. JSON形式で返してください

返答形式:
{
  "title": "イベントタイトル",
  "description": "詳細な説明",
  "startDate": "2024-01-01T10:00:00",
  "endDate": "2024-01-01T11:00:00",
  "allDay": false
}
`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "あなたはスケジュール管理の専門家です。タスクから適切なカレンダーイベントを作成します。"
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('AIからの応答が空です');
      }

      // JSONをパース（エラーハンドリング付き）
      try {
        const cleanContent = content.replace(new RegExp('```json\\n?', 'g'), '').replace(new RegExp('```\\n?', 'g'), '').trim();
        const event = JSON.parse(cleanContent);
        
        if (typeof event !== 'object' || event === null) {
          throw new Error('AIの応答がオブジェクト形式ではありません');
        }
        
        return event;
      } catch (parseError) {
        console.error('JSONパースエラー:', parseError);
        console.error('AI応答内容:', content);
        
        // フォールバック: デフォルトイベントを生成
        return this.generateFallbackCalendarEvent(todoText);
      }
    } catch (error) {
      console.error('AI カレンダーイベント生成エラー:', error);
      throw new Error('カレンダーイベントの生成に失敗しました');
    }
  }

  /**
   * フォールバック: 手動でTo-Doを生成
   */
  private generateFallbackTodos(memoContent: string): AITodoItem[] {
    const todos: AITodoItem[] = [];
    const lines = memoContent.split('\n').filter(line => line.trim());
    
    lines.forEach((line, index) => {
      if (line.trim() && index < 5) { // 最大5個まで
        todos.push({
          text: line.trim(),
          priority: index < 2 ? 'high' : index < 4 ? 'medium' : 'low'
        });
      }
    });
    
    // デフォルトのTo-Doを追加
    if (todos.length === 0) {
      todos.push({
        text: 'メモの内容を整理する',
        priority: 'medium'
      });
    }
    
    return todos;
  }

  /**
   * フォールバック: 手動で細分化To-Doを生成
   */
  private generateFallbackRefinedTodos(todoText: string): AITodoItem[] {
    return [
      {
        text: `${todoText} - 準備作業`,
        priority: 'high'
      },
      {
        text: `${todoText} - 実行作業`,
        priority: 'medium'
      },
      {
        text: `${todoText} - 確認作業`,
        priority: 'low'
      }
    ];
  }

  /**
   * フォールバック: デフォルトカレンダーイベントを生成
   */
  private generateFallbackCalendarEvent(todoText: string): AICalendarEvent {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    
    const endTime = new Date(tomorrow);
    endTime.setHours(11, 0, 0, 0);
    
    return {
      title: todoText,
      description: `タスク: ${todoText}`,
      startDate: tomorrow.toISOString(),
      endDate: endTime.toISOString(),
      allDay: false
    };
  }
}

export const aiService = new AIService();