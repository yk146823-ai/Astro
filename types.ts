
export enum Sender {
  User = 'user',
  Bot = 'bot',
  System = 'system'
}

export interface GameData {
  story: string;
  options: string[];
  location: string;
  inventory: string[];
  astroMood: 'happy' | 'sad' | 'confused' | 'excited' | 'scared' | 'heroic';
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: number;
  gameData?: GameData;
}

export interface LoginState {
  google: boolean;
  microsoft: boolean;
  roblox: boolean;
  github: boolean;
}

export type LoginService = keyof LoginState;

export enum GameState {
  Login = 'LOGIN',
  Intro = 'INTRO',
  Playing = 'PLAYING',
  GameOver = 'GAMEOVER'
}
