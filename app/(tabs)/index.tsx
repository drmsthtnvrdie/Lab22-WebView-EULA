import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';

const { width } = Dimensions.get('window');

// Определяем типы для задач
type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
};

type FilterType = 'all' | 'active' | 'completed';

// Кастомный хук для управления задачами
const useTodoList = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [newTask, setNewTask] = useState('');

  // Фильтруем задачи
  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  // Добавление задачи
  const addTodo = () => {
    if (newTask.trim() === '') {
      Alert.alert('Внимание', 'Введите текст задачи');
      return;
    }

    const newTodo: Todo = {
      id: Date.now().toString(),
      text: newTask.trim(),
      completed: false,
      createdAt: new Date().toLocaleTimeString(),
    };

    setTodos(prev => [newTodo, ...prev]);
    setNewTask('');
  };

  // Переключение статуса задачи
  const toggleTodo = (id: string) => {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  // Удаление задачи
  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  // Статистика
  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const active = total - completed;
    return { total, completed, active };
  }, [todos]);

  return {
    todos,
    filteredTodos,
    newTask,
    setNewTask,
    filter,
    setFilter,
    addTodo,
    toggleTodo,
    deleteTodo,
    stats,
  };
};

// Кастомный хук для логирования
const useLogger = () => {
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const newLog = `${new Date().toLocaleTimeString()}: ${message}`;
    setLogs(prev => [newLog, ...prev.slice(0, 8)]);
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return { logs, addLog, clearLogs };
};

// Компонент задачи
const TodoItem = ({ item, onToggle, onDelete }: { 
  item: Todo; 
  onToggle: (id: string) => void; 
  onDelete: (id: string) => void;
}) => (
  <View style={styles.todoItem}>
    <TouchableOpacity
      style={styles.todoCheckbox}
      onPress={() => onToggle(item.id)}
    >
      <View style={[styles.checkbox, item.completed && styles.checkboxCompleted]}>
        {item.completed && <Text style={styles.checkmark}>✓</Text>}
      </View>
    </TouchableOpacity>
    
    <View style={styles.todoContent}>
      <Text style={[styles.todoText, item.completed && styles.todoCompleted]}>
        {item.text}
      </Text>
      <Text style={styles.todoDate}>{item.createdAt}</Text>
    </View>
    
    <TouchableOpacity
      style={styles.deleteButton}
      onPress={() => onDelete(item.id)}
    >
      <Text style={styles.deleteText}>×</Text>
    </TouchableOpacity>
  </View>
);

export default function App() {
  const [buttonClass, setButtonClass] = useState<'on' | 'off'>('off');
  const [pressCount, setPressCount] = useState(0);
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [showWebView, setShowWebView] = useState(true);

  const todoHook = useTodoList();
  const { logs, addLog, clearLogs } = useLogger();

  useEffect(() => {
    addLog('Компонент смонтирован');
  }, []);

  useEffect(() => {
    if (pressCount > 0) {
      addLog(`Нажатий: ${pressCount}`);
    }
  }, [pressCount]);

  const handlePress = () => {
    const newClass = buttonClass === 'off' ? 'on' : 'off';
    const newCount = pressCount + 1;
    
    setButtonClass(newClass);
    setPressCount(newCount);
    addLog(`Кнопка: ${newClass}, всего: ${newCount}`);
  };

  const handleAccept = () => {
    Alert.alert('Принято', 'Вы приняли лицензионное соглашение!');
    addLog('Соглашение принято');
  };

  const handleReject = () => {
    Alert.alert('Отклонено', 'Вы отклонили лицензионное соглашение');
    addLog('Соглашение отклонено');
  };

  const toggleWebView = () => {
    setShowWebView(!showWebView);
    addLog(showWebView ? 'WebView скрыт' : 'WebView показан');
  };

  const changeBackgroundColor = () => {
    const colors = ['#ffffff', '#f0f8ff', '#fff0f5', '#f5fffa'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    setBackgroundColor(randomColor);
    addLog(`Фон: ${randomColor}`);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Лабораторная работа №25</Text>
            <Text style={styles.subtitle}>Хуки React: useState, useEffect, кастомные хуки</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>useState</Text>
            <TouchableOpacity
              style={[
                styles.button,
                buttonClass === 'on' ? styles.buttonOn : styles.buttonOff,
              ]}
              onPress={handlePress}
            >
              <Text style={styles.buttonText}>
                {buttonClass === 'on' ? 'ВКЛ' : 'ВЫКЛ'} ({pressCount})
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Todo List</Text>
            
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                value={todoHook.newTask}
                onChangeText={todoHook.setNewTask}
                placeholder="Новая задача..."
                placeholderTextColor="#999"
              />
              <TouchableOpacity
                style={styles.addButton}
                onPress={todoHook.addTodo}
              >
                <Text style={styles.addButtonText}>+</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.filterContainer}>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  todoHook.filter === 'all' && styles.filterButtonActive,
                ]}
                onPress={() => todoHook.setFilter('all')}
              >
                <Text style={styles.filterText}>Все ({todoHook.stats.total})</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  todoHook.filter === 'active' && styles.filterButtonActive,
                ]}
                onPress={() => todoHook.setFilter('active')}
              >
                <Text style={styles.filterText}>Активные ({todoHook.stats.active})</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  todoHook.filter === 'completed' && styles.filterButtonActive,
                ]}
                onPress={() => todoHook.setFilter('completed')}
              >
                <Text style={styles.filterText}>Выполненные ({todoHook.stats.completed})</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={todoHook.filteredTodos}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TodoItem
                  item={item}
                  onToggle={todoHook.toggleTodo}
                  onDelete={todoHook.deleteTodo}
                />
              )}
              ListEmptyComponent={
                <Text style={styles.emptyList}>Нет задач</Text>
              }
              scrollEnabled={false}
              style={styles.todoList}
            />
          </View>

          <View style={styles.card}>
            <View style={styles.webviewHeader}>
              <Text style={styles.cardTitle}>WebView</Text>
              <TouchableOpacity onPress={toggleWebView} style={styles.toggleButton}>
                <Text style={styles.toggleButtonText}>
                  {showWebView ? 'Скрыть' : 'Показать'}
                </Text>
              </TouchableOpacity>
            </View>
            
            {showWebView && (
              <WebView
                source={{ uri: "https://appmakers.dev/sample_eula.html" }}
                style={styles.webview}
              />
            )}

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionButton, styles.rejectButton]}
                onPress={handleReject}
              >
                <Text style={styles.actionButtonText}>Отклонить</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.acceptButton]}
                onPress={handleAccept}
              >
                <Text style={styles.actionButtonText}>Принять</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.logHeader}>
              <Text style={styles.cardTitle}>Логи</Text>
              <TouchableOpacity onPress={clearLogs}>
                <Text style={styles.clearLogsText}>Очистить</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.logsContainer}>
              {logs.length > 0 ? (
                logs.map((log, index) => (
                  <Text key={index} style={styles.logEntry}>{log}</Text>
                ))
              ) : (
                <Text style={styles.emptyList}>Логов пока нет</Text>
              )}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Управление</Text>
            <View style={styles.controlRow}>
              <TouchableOpacity
                style={[styles.controlButton, styles.colorButton]}
                onPress={changeBackgroundColor}
              >
                <Text style={styles.controlButtonText}>Фон</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.controlButton, styles.resetButton]}
                onPress={() => {
                  setPressCount(0);
                  setButtonClass('off');
                  addLog('Сброс');
                }}
              >
                <Text style={styles.controlButtonText}>Сброс</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2d3436', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#636e72', textAlign: 'center', marginTop: 5 },
  card: { 
    backgroundColor: 'white', 
    borderRadius: 12, 
    padding: 16, 
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#2d3436', marginBottom: 12 },
  button: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 25, alignItems: 'center' },
  buttonOn: { backgroundColor: '#4cd964' },
  buttonOff: { backgroundColor: '#ff6b6b' },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  
  // Todo List
  inputContainer: { flexDirection: 'row', marginBottom: 12 },
  input: { 
    flex: 1, 
    borderWidth: 1, 
    borderColor: '#ddd', 
    borderRadius: 8, 
    paddingHorizontal: 12, 
    paddingVertical: 10, 
    fontSize: 16, 
    marginRight: 8 
  },
  addButton: { 
    width: 44, 
    height: 44, 
    borderRadius: 8, 
    backgroundColor: '#4cd964', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  addButtonText: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  filterContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  filterButton: { 
    flex: 1, 
    paddingVertical: 8, 
    alignItems: 'center', 
    backgroundColor: '#f5f5f5', 
    marginHorizontal: 4, 
    borderRadius: 8 
  },
  filterButtonActive: { backgroundColor: '#4cd964' },
  filterText: { fontSize: 12, color: '#666' },
  todoList: { maxHeight: 200 },
  todoItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 10, 
    borderBottomWidth: 1, 
    borderBottomColor: '#f0f0f0' 
  },
  todoCheckbox: { marginRight: 12 },
  checkbox: { 
    width: 22, 
    height: 22, 
    borderRadius: 11, 
    borderWidth: 2, 
    borderColor: '#4cd964', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  checkboxCompleted: { backgroundColor: '#4cd964' },
  checkmark: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  todoContent: { flex: 1 },
  todoText: { fontSize: 15, color: '#333' },
  todoCompleted: { textDecorationLine: 'line-through', color: '#999' },
  todoDate: { fontSize: 11, color: '#999', marginTop: 2 },
  deleteButton: { padding: 6 },
  deleteText: { fontSize: 18, color: '#ff6b6b', fontWeight: 'bold' },
  emptyList: { textAlign: 'center', color: '#999', fontStyle: 'italic', paddingVertical: 16 },
  
  // WebView
  webviewHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 10 
  },
  toggleButton: { 
    paddingHorizontal: 10, 
    paddingVertical: 5, 
    backgroundColor: '#e8e8e8', 
    borderRadius: 8 
  },
  toggleButtonText: { fontSize: 12, color: '#636e72' },
  webview: { height: 150, borderRadius: 8, marginVertical: 8 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 },
  actionButton: { 
    paddingVertical: 10, 
    paddingHorizontal: 24, 
    borderRadius: 8, 
    minWidth: 120, 
    alignItems: 'center' 
  },
  actionButtonText: { color: 'white', fontWeight: '600', fontSize: 14 },
  rejectButton: { backgroundColor: '#ff6b6b' },
  acceptButton: { backgroundColor: '#4cd964' },
  
  // Логи
  logHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  clearLogsText: { color: '#ff6b6b', fontSize: 12 },
  logsContainer: { 
    backgroundColor: '#f8f9fa', 
    borderRadius: 8, 
    padding: 12, 
    minHeight: 100 
  },
  logEntry: { fontSize: 12, color: '#636e72', marginBottom: 4, fontFamily: 'monospace' },
  
  // Управление
  controlRow: { flexDirection: 'row', justifyContent: 'space-around' },
  controlButton: { 
    paddingVertical: 10, 
    paddingHorizontal: 20, 
    borderRadius: 8, 
    alignItems: 'center', 
    minWidth: 100 
  },
  controlButtonText: { color: 'white', fontWeight: '600', fontSize: 14 },
  colorButton: { backgroundColor: '#5ac8fa' },
  resetButton: { backgroundColor: '#a5a5a5' },
});