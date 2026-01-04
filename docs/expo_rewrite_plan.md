# Expo（React Native）書き換え計画

## 目的
既存のWebアプリ（React + Vite）を、Expoフレームワーク（React Nativeベース）で新しくクロスプラットフォーム（iOS/Android/必要ならWebも）対応できるアプリとして書き直します。

## 全体方針

1. **Expo新規プロジェクトの作成**
   - `npx create-expo-app your-app-name --template tabs` などでTypeScript対応雛形を作成
2. **ディレクトリ構成・開発ツールの導入**
   - src/以下にコンポーネントやロジックを整理
   - TypeScriptで実装
3. **必要なライブラリ選定・インストール**
   - React Navigation（画面遷移）
   - AsyncStorage、supabase-js（バックエンド連携）
   - UIライブラリ（React Native Paper, NativeWind など）
4. **画面・コンポーネントの作成**
   - 既存WebアプリのUI/UXを参考に再設計。React Nativeのコンポーネントへ置き換え 
5. **ビジネスロジック＆API周辺のTypeScriptコード流用**
   - バリデーション・データ型・API通信処理など、流用可能な部分は積極的に再利用
6. **クロスプラットフォーム動作確認**
   - iOS/Android シミュレータ, 実機, ExpoGoアプリ等で検証
7. **細部の調整・追加機能の実装**
   - モバイルならではのUI配慮やネイティブ連携も考慮

## メモ/補足
- React Native（Expo）はWeb用ReactとはUIコンポーネントが異なるため、UI部分は基本的に書き直し（ロジック、型は流用可）
- Web版もカバーしたい場合は `react-native-web` との組合わせで実現可能

