import CreateRule from "./CreateRule";

interface LivePreviewModel{
    configName: string;
    config: ConfigModel[];
    showPreview?: boolean;
    previewId?: string;
  }

  interface ConfigModel{
    keyName: keyof CreateRule;
    DisplayName: string;
  }


export default LivePreviewModel;

