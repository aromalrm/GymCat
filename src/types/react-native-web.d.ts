import "react-native";

// react-native-web renders `dataSet` as data-* attributes; global.css uses them for
// the phone layout and animations. Native ignores the prop.
declare module "react-native" {
  interface ViewProps {
    dataSet?: Record<string, string>;
  }
  interface TextProps {
    dataSet?: Record<string, string>;
  }
  interface PressableProps {
    dataSet?: Record<string, string>;
  }
}
