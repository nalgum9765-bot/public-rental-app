import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

/** 카카오 로드뷰 (앱: 웹뷰로 우리 서버의 로드뷰 페이지를 띄움) */
export function RoadviewFrame({ uri }: { uri: string }) {
  return <WebView source={{ uri }} style={StyleSheet.absoluteFill} scrollEnabled={false} allowsInlineMediaPlayback />;
}
