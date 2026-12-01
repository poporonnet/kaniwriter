import { Flex, Stack } from "@mantine/core";
import { CommandInput } from "components/CommandInput";
import { Log } from "components/Log";
import { SourceCodeTab } from "components/SourceCodeTab";
import { UnsupportedBrowserModal } from "components/UnsupportedBrowserModal";
import { useCompiler } from "hooks/useCompiler";
import { useControlButtons } from "hooks/useControlButtons";
import { useMrbwrite } from "hooks/useMrbwrite";
import { useOption } from "hooks/useOption";
import { useQuery } from "hooks/useQuery";
import { useTarget } from "hooks/useTarget";
import { Target } from "libs/mrbwrite/controller";
import { serialMiddleware } from "libs/mrbwrite/middleware";
import { esp32, MrbwriteProfile, rboard } from "libs/mrbwrite/profile";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export const Home = () => {
  const { i18n } = useTranslation("ns1");
  const query = useQuery();
  const id = query.get("id") ?? undefined;

  const [log, setLog] = useState<string[]>([]);

  const [CompilerCard, { code, sourceCode, compileStatus }] = useCompiler(id);
  const getProfile = useCallback((target: Target): MrbwriteProfile => {
    switch (target) {
      case "ESP32":
        return esp32;
      case "RBoard":
        return rboard;
    }
  }, []);
  const [TargetSelector, { target }] = useTarget((target) =>
    connector.setProfile(getProfile(target))
  );
  const [OptionList, option] = useOption();

  const { connector, method } = useMrbwrite(
    {
      profile: target && getProfile(target),
      log: (message, params) => console.log(message, params),
      onListen: (buffer) => setLog([...buffer]),
    },
    serialMiddleware
  );

  const startConnection = useCallback(
    async (customRequest?: () => Promise<SerialPort>) => {
      const res = await method.connect({ customRequest });
      if (res.isFailure()) return;

      await Promise.all([method.startListen(), method.startEnter(1000)]);
    },
    [method]
  );

  const [ControlButtons] = useControlButtons(
    code,
    target,
    compileStatus,
    option,
    connector,
    method,
    startConnection
  );

  useEffect(() => {
    if (!option.autoConnect) return;

    const tryAutoConnect = async () => {
      const ports = await navigator.serial.getPorts();
      console.log(ports);
      if (ports.length == 0) return;

      startConnection(async () => ports[0]);
    };

    tryAutoConnect();
  }, [option.autoConnect, startConnection]);

  useEffect(() => {
    const locale = localStorage.getItem("locale");
    if (!locale) return;

    i18n.changeLanguage(locale);
  }, [i18n]);

  // WebSerialAPIに対応するブラウザかどうかを確認
  const isSupported = "serial" in navigator;
  return (
    <>
      <UnsupportedBrowserModal defaultOpen={!isSupported} />
      <Flex w="100%" miw="30rem" maw="65rem" mih="35rem" flex={1} gap="1rem">
        <Stack w="15rem" miw="15rem" gap="1.5rem" align="center">
          <CompilerCard />
          <TargetSelector />
          <OptionList />
        </Stack>

        <Stack miw="25rem" flex={1} gap="1rem">
          <Log log={log} autoScroll={option.autoScroll} />
          <ControlButtons />
          <CommandInput
            onSubmit={(command) =>
              method.sendCommand(command, { force: true, ignoreResponse: true })
            }
          />
        </Stack>
      </Flex>
      <SourceCodeTab sourceCode={sourceCode} disable={!id} />
    </>
  );
};
