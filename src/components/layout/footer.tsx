"use client";

import { useId, useState, type ReactNode } from "react";
import { Icon } from "../folio/Ui";
import { openPrivacyModal } from "../ui/privacy-modal";
import { openSection } from "../folio/InlineView";
import { LogoMark } from "../ui/logo";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";

function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="footGroup">
      <h3>
        <span>{title}</span>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {title}<Icon name="plus" size={18} />
        </button>
      </h3>
      <div className="footLinks" id={id} data-open={open || undefined}>{children}</div>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="siteFoot">
      <div className="footTop" role="navigation" aria-label="Разделы сайта">
        <a href="#top" className="footBrand"><LogoMark size={26}/> Т3 Автоматизация</a>
        <FooterGroup title="Проект">
          <a href="#services">Услуги и решения</a>
          <a href="#configurator">Конфигуратор</a>
          <a href="#process">Этапы работы</a>
          <a href="#faq">Частые вопросы</a>
        </FooterGroup>
        <FooterGroup title="Компания">
          <a href="#about">Инженерный центр</a>
          <a href="#cooperation">Сотрудничество</a>
          <button onClick={()=>openSection('about', '')}>Кейсы</button>
          <a href="#contacts">Контакты</a>
        </FooterGroup>
        <FooterGroup title="Документы">
          <button onClick={() => openSection('vendors', 'certificates')}>Сертификаты</button>
          <button onClick={() => openSection('contacts', true)}>Реквизиты</button>
          <a href="#lead-magnet">Материалы</a>
          <button onClick={openPrivacyModal}>Конфиденциальность</button>
        </FooterGroup>
      </div>
      <div className="footBase">
        <span>© ООО «Т3 - Автоматизация»</span>
        <span>ИНН 9734028824 · ОГРН 1267700304178</span>
        <div><ThemeToggle variant="default" /><LanguageToggle variant="default" /></div>
      </div>
    </footer>
  );
}
