"use client";

import Whiteboard, { DefaultUserMenu } from "@mlsmart/whiteboard";
import "@mlsmart/whiteboard/styles.css";

function Logo() {
  return (
    <img
      src="/logo.png"
      alt="Draw Editor"
      draggable={false}
      className="h-5 w-auto object-contain @5xl:h-6"
    />
  );
}

function Avatar() {
  return <img src="/icon.png" alt="" className="h-full w-full object-cover" />;
}

function Watermark() {
  return (
    <img
      src="/watermark.png"
      alt=""
      draggable={false}
      className="h-full w-auto"
    />
  );
}

export default function WhiteboardHost({
  readOnly = false,
}: {
  readOnly?: boolean;
}) {
  return (
    <Whiteboard
      readOnly={readOnly}
      persistenceKey="1234567"
      brand={{ logo: Logo, icon: Avatar, watermark: Watermark }}
      components={{ UserMenu: DefaultUserMenu }}
    />
  );
}
