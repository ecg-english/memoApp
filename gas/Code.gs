/**
 * メモアプリ用 Google Apps Script API
 * スプレッドシートをデータベースとして使用
 */

// スプレッドシートの設定
// 実際のスプレッドシートIDに置き換えてください
// スプレッドシートのURLから /d/ と /edit の間の文字列をコピーしてください
const SPREADSHEET_ID = '1XayDX-yZWVnXCnSBZs4UEXC7KJU5Z_quuIe0MswuOMc';
const FOLDERS_SHEET = 'folders';
const MEMOS_SHEET = 'memos';
const TODOS_SHEET = 'todos';
const CALENDAR_EVENTS_SHEET = 'calendar_events';

/**
 * 初期化処理 - スプレッドシートにシートを作成
 */
function initializeSheets() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  
  // フォルダシートの作成
  let foldersSheet = ss.getSheetByName(FOLDERS_SHEET);
  if (!foldersSheet) {
    foldersSheet = ss.insertSheet(FOLDERS_SHEET);
    foldersSheet.getRange(1, 1, 1, 4).setValues([['id', 'name', 'parentId', 'createdAt']]);
  }
  
  // メモシートの作成
  let memosSheet = ss.getSheetByName(MEMOS_SHEET);
  if (!memosSheet) {
    memosSheet = ss.insertSheet(MEMOS_SHEET);
    memosSheet.getRange(1, 1, 1, 6).setValues([['id', 'title', 'content', 'folderId', 'createdAt', 'updatedAt']]);
  }
  
  // To-Doシートの作成
  let todosSheet = ss.getSheetByName(TODOS_SHEET);
  if (!todosSheet) {
    todosSheet = ss.insertSheet(TODOS_SHEET);
    todosSheet.getRange(1, 1, 1, 7).setValues([['id', 'memoId', 'text', 'completed', 'priority', 'parentTodoId', 'createdAt']]);
  }

  // カレンダーイベントシートの作成
  let calendarEventsSheet = ss.getSheetByName(CALENDAR_EVENTS_SHEET);
  if (!calendarEventsSheet) {
    calendarEventsSheet = ss.insertSheet(CALENDAR_EVENTS_SHEET);
    calendarEventsSheet.getRange(1, 1, 1, 9).setValues([['id', 'memoId', 'title', 'description', 'startDate', 'endDate', 'allDay', 'reminderEmail', 'createdAt']]);
  }
}

/**
 * フォルダ関連のAPI
 */

// フォルダ一覧取得
function getFolders() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(FOLDERS_SHEET);
  const data = sheet.getDataRange().getValues();
  
  if (data.length <= 1) return [];
  
  const folders = [];
  for (let i = 1; i < data.length; i++) {
    folders.push({
      id: data[i][0],
      name: data[i][1],
      parentId: data[i][2] || null,
      createdAt: data[i][3]
    });
  }
  
  return folders;
}

// フォルダ作成
function createFolder(name, parentId = null) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(FOLDERS_SHEET);
  
  const id = Utilities.getUuid();
  const createdAt = new Date().toISOString();
  
  sheet.appendRow([id, name, parentId, createdAt]);
  
  return { id, name, parentId, createdAt };
}

// フォルダ更新
function updateFolder(id, name) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(FOLDERS_SHEET);
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.getRange(i + 1, 2).setValue(name);
      return { success: true };
    }
  }
  
  return { success: false, error: 'フォルダが見つかりません' };
}

// フォルダ削除
function deleteFolder(id) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const foldersSheet = ss.getSheetByName(FOLDERS_SHEET);
  const memosSheet = ss.getSheetByName(MEMOS_SHEET);
  
  // 子フォルダがあるかチェック
  const folders = getFolders();
  const hasChildren = folders.some(folder => folder.parentId === id);
  
  if (hasChildren) {
    return { success: false, error: '子フォルダが存在するため削除できません' };
  }
  
  // フォルダ内のメモを削除
  const memos = getMemos();
  const folderMemos = memos.filter(memo => memo.folderId === id);
  
  for (const memo of folderMemos) {
    deleteMemo(memo.id);
  }
  
  // フォルダを削除
  const data = foldersSheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      foldersSheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  
  return { success: false, error: 'フォルダが見つかりません' };
}

/**
 * メモ関連のAPI
 */

// メモ一覧取得
function getMemos(folderId = null) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(MEMOS_SHEET);
  const data = sheet.getDataRange().getValues();
  
  if (data.length <= 1) return [];
  
  const memos = [];
  for (let i = 1; i < data.length; i++) {
    const memo = {
      id: data[i][0],
      title: data[i][1],
      content: data[i][2],
      folderId: data[i][3],
      createdAt: data[i][4],
      updatedAt: data[i][5]
    };
    
    if (folderId === null || memo.folderId === folderId) {
      memos.push(memo);
    }
  }
  
  return memos;
}

// メモ作成
function createMemo(title, content, folderId = null) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(MEMOS_SHEET);
  
  const id = Utilities.getUuid();
  const now = new Date().toISOString();
  
  sheet.appendRow([id, title, content, folderId, now, now]);
  
  return { id, title, content, folderId, createdAt: now, updatedAt: now };
}

// メモ更新
function updateMemo(id, title, content) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(MEMOS_SHEET);
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      const now = new Date().toISOString();
      sheet.getRange(i + 1, 2).setValue(title);
      sheet.getRange(i + 1, 3).setValue(content);
      sheet.getRange(i + 1, 6).setValue(now);
      return { success: true };
    }
  }
  
  return { success: false, error: 'メモが見つかりません' };
}

// メモ削除
function deleteMemo(id) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(MEMOS_SHEET);
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  
  return { success: false, error: 'メモが見つかりません' };
}

// メモ移動
function moveMemo(id, folderId) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(MEMOS_SHEET);
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.getRange(i + 1, 4).setValue(folderId);
      return { success: true };
    }
  }
  
  return { success: false, error: 'メモが見つかりません' };
}

// 検索機能
function searchMemos(query) {
  const memos = getMemos();
  const results = memos.filter(memo => 
    memo.title.toLowerCase().includes(query.toLowerCase()) ||
    memo.content.toLowerCase().includes(query.toLowerCase())
  );
  
  return results;
}

/**
 * To-Do関連のAPI
 */

// To-Do一覧取得
function getTodos(memoId) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    if (!ss) {
      throw new Error('スプレッドシートが見つかりません');
    }
    
    const sheet = ss.getSheetByName(TODOS_SHEET);
    if (!sheet) {
      return []; // シートが存在しない場合は空配列を返す
    }
    
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) return [];
    
    const todos = [];
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === memoId) {
        todos.push({
          id: data[i][0],
          memoId: data[i][1],
          text: data[i][2],
          completed: data[i][3] === 'TRUE',
          priority: data[i][4],
          parentTodoId: data[i][5] || null,
          createdAt: data[i][6]
        });
      }
    }
    
    return todos;
  } catch (error) {
    console.error('getTodos error:', error);
    return []; // エラーの場合は空配列を返す
  }
}

// To-Do作成
function createTodo(memoId, text, completed, priority, parentTodoId = null) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    if (!ss) {
      throw new Error('スプレッドシートが見つかりません');
    }
    
    let sheet = ss.getSheetByName(TODOS_SHEET);
    if (!sheet) {
      // シートが存在しない場合は作成
      sheet = ss.insertSheet(TODOS_SHEET);
      sheet.getRange(1, 1, 1, 7).setValues([['id', 'memoId', 'text', 'completed', 'priority', 'parentTodoId', 'createdAt']]);
    }
    
    const id = Utilities.getUuid();
    const createdAt = new Date().toISOString();
    
    sheet.appendRow([id, memoId, text, completed, priority, parentTodoId, createdAt]);
    
    return { id, memoId, text, completed, priority, parentTodoId, createdAt };
  } catch (error) {
    console.error('createTodo error:', error);
    throw new Error('To-Doの作成に失敗しました: ' + error.toString());
  }
}

// To-Do更新
function updateTodo(id, text, completed) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(TODOS_SHEET);
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.getRange(i + 1, 3).setValue(text);
      sheet.getRange(i + 1, 4).setValue(completed);
      return { success: true };
    }
  }
  
  return { success: false, error: 'To-Doが見つかりません' };
}

// To-Do削除
function deleteTodo(id) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(TODOS_SHEET);
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  
  return { success: false, error: 'To-Doが見つかりません' };
}

/**
 * カレンダーイベント関連のAPI
 */

// カレンダーイベント一覧取得
function getCalendarEvents(memoId) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    if (!ss) { throw new Error('スプレッドシートが見つかりません'); }
    
    const sheet = ss.getSheetByName(CALENDAR_EVENTS_SHEET);
    if (!sheet) { return []; }
    
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) return [];
    
    const events = [];
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === memoId) {
        events.push({
          id: data[i][0],
          memoId: data[i][1],
          title: data[i][2],
          description: data[i][3],
          startDate: data[i][4],
          endDate: data[i][5],
          allDay: data[i][6] === 'TRUE',
          reminderEmail: data[i][7] || null,
          createdAt: data[i][8]
        });
      }
    }
    
    return events;
  } catch (error) {
    console.error('getCalendarEvents error:', error);
    return [];
  }
}

// カレンダーイベント作成
function createCalendarEvent(memoId, title, description, startDate, endDate, allDay, reminderEmail) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    if (!ss) { throw new Error('スプレッドシートが見つかりません'); }
    
    let sheet = ss.getSheetByName(CALENDAR_EVENTS_SHEET);
    if (!sheet) {
      sheet = ss.insertSheet(CALENDAR_EVENTS_SHEET);
      sheet.getRange(1, 1, 1, 9).setValues([['id', 'memoId', 'title', 'description', 'startDate', 'endDate', 'allDay', 'reminderEmail', 'createdAt']]);
    }
    
    const id = Utilities.getUuid();
    const createdAt = new Date().toISOString();
    
    sheet.appendRow([id, memoId, title, description, startDate, endDate, allDay, reminderEmail, createdAt]);
    
    return { id, memoId, title, description, startDate, endDate, allDay, reminderEmail, createdAt };
  } catch (error) {
    console.error('createCalendarEvent error:', error);
    throw new Error('カレンダーイベントの作成に失敗しました: ' + error.toString());
  }
}

// カレンダーイベント更新
function updateCalendarEvent(id, title, description, startDate, endDate, allDay, reminderEmail) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(CALENDAR_EVENTS_SHEET);
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.getRange(i + 1, 3, 1, 6).setValues([[title, description, startDate, endDate, allDay, reminderEmail]]);
      return { success: true };
    }
  }
  
  return { success: false, error: 'カレンダーイベントが見つかりません' };
}

// カレンダーイベント削除
function deleteCalendarEvent(id) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(CALENDAR_EVENTS_SHEET);
  const data = sheet.getDataRange().getValues();
  
  for (let i = data.length - 1; i >= 1; i--) {
    if (data[i][0] === id) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  
  return { success: false, error: 'カレンダーイベントが見つかりません' };
}

/**
 * Web App として公開するための関数
 */

function doGet(e) {
  const action = e.parameter.action;
  
  try {
    switch (action) {
      case 'getFolders':
        return ContentService.createTextOutput(JSON.stringify(getFolders()))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'createFolder':
        const folderName = e.parameter.name;
        const parentId = e.parameter.parentId || null;
        return ContentService.createTextOutput(JSON.stringify(createFolder(folderName, parentId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'updateFolder':
        const folderId = e.parameter.id;
        const newName = e.parameter.name;
        return ContentService.createTextOutput(JSON.stringify(updateFolder(folderId, newName)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'deleteFolder':
        const deleteFolderId = e.parameter.id;
        return ContentService.createTextOutput(JSON.stringify(deleteFolder(deleteFolderId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'getMemos':
        const memoFolderId = e.parameter.folderId || null;
        return ContentService.createTextOutput(JSON.stringify(getMemos(memoFolderId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'createMemo':
        const memoTitle = e.parameter.title;
        const memoContent = e.parameter.content;
        const createMemoFolderId = e.parameter.folderId || null;
        return ContentService.createTextOutput(JSON.stringify(createMemo(memoTitle, memoContent, createMemoFolderId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'updateMemo':
        const updateMemoId = e.parameter.id;
        const updateTitle = e.parameter.title;
        const updateContent = e.parameter.content;
        return ContentService.createTextOutput(JSON.stringify(updateMemo(updateMemoId, updateTitle, updateContent)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'deleteMemo':
        const deleteMemoId = e.parameter.id;
        return ContentService.createTextOutput(JSON.stringify(deleteMemo(deleteMemoId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'moveMemo':
        const moveMemoId = e.parameter.id;
        const moveFolderId = e.parameter.folderId;
        return ContentService.createTextOutput(JSON.stringify(moveMemo(moveMemoId, moveFolderId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'searchMemos':
        const searchQuery = e.parameter.query;
        return ContentService.createTextOutput(JSON.stringify(searchMemos(searchQuery)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'getTodos':
        const todoMemoId = e.parameter.memoId;
        return ContentService.createTextOutput(JSON.stringify(getTodos(todoMemoId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'createTodo':
        const createTodoMemoId = e.parameter.memoId;
        const createTodoText = e.parameter.text;
        const createTodoCompleted = e.parameter.completed === 'true';
        const createTodoPriority = e.parameter.priority;
        const createTodoParentId = e.parameter.parentTodoId || null;
        return ContentService.createTextOutput(JSON.stringify(createTodo(createTodoMemoId, createTodoText, createTodoCompleted, createTodoPriority, createTodoParentId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'updateTodo':
        const updateTodoId = e.parameter.id;
        const updateTodoText = e.parameter.text;
        const updateTodoCompleted = e.parameter.completed === 'true';
        return ContentService.createTextOutput(JSON.stringify(updateTodo(updateTodoId, updateTodoText, updateTodoCompleted)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'deleteTodo':
        const deleteTodoId = e.parameter.id;
        return ContentService.createTextOutput(JSON.stringify(deleteTodo(deleteTodoId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'getCalendarEvents':
        const calendarMemoId = e.parameter.memoId;
        return ContentService.createTextOutput(JSON.stringify(getCalendarEvents(calendarMemoId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'createCalendarEvent':
        const createEventMemoId = e.parameter.memoId;
        const createEventTitle = e.parameter.title;
        const createEventDescription = e.parameter.description;
        const createEventStartDate = e.parameter.startDate;
        const createEventEndDate = e.parameter.endDate;
        const createEventAllDay = e.parameter.allDay === 'true';
        const createEventReminderEmail = e.parameter.reminderEmail || null;
        return ContentService.createTextOutput(JSON.stringify(createCalendarEvent(createEventMemoId, createEventTitle, createEventDescription, createEventStartDate, createEventEndDate, createEventAllDay, createEventReminderEmail)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'updateCalendarEvent':
        const updateEventId = e.parameter.id;
        const updateEventTitle = e.parameter.title;
        const updateEventDescription = e.parameter.description;
        const updateEventStartDate = e.parameter.startDate;
        const updateEventEndDate = e.parameter.endDate;
        const updateEventAllDay = e.parameter.allDay === 'true';
        const updateEventReminderEmail = e.parameter.reminderEmail || null;
        return ContentService.createTextOutput(JSON.stringify(updateCalendarEvent(updateEventId, updateEventTitle, updateEventDescription, updateEventStartDate, updateEventEndDate, updateEventAllDay, updateEventReminderEmail)))
          .setMimeType(ContentService.MimeType.JSON);
        
      case 'deleteCalendarEvent':
        const deleteEventId = e.parameter.id;
        return ContentService.createTextOutput(JSON.stringify(deleteCalendarEvent(deleteEventId)))
          .setMimeType(ContentService.MimeType.JSON);
        
      default:
        return ContentService.createTextOutput(JSON.stringify({ error: '無効なアクションです' }))
          .setMimeType(ContentService.MimeType.JSON);
    }
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  return doGet(e);
}
