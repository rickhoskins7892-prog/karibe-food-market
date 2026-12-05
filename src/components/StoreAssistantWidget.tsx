import React, { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
  ShoppingBag,
  Tag,
  X,
} from 'lucide-react';
import { STORE_INFO } from '../data/storeData';
import { PageRoute } from '../types/store';

interface StoreAssistantWidgetProps {
  onNavigate: (page: PageRoute) => void;
}

type MessageAction =
  | {
      type: 'link';
      label: string;
      href: string;
      external?: boolean;
      icon: 'maps' | 'phone';
      tone: 'red' | 'emerald' | 'dark';
    }
  | {
      type: 'navigate';
      label: string;
      page: PageRoute;
      icon: 'bag' | 'tag';
      tone: 'dark';
    };

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  secondaryText?: string;
  spanishText?: string;
  actions?: MessageAction[];
  includeFallbackLinks?: boolean;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  sender: 'assistant',
  text: 'Bonjou, ¡Hola! & Welcome to Karibe Food Market! 🌴 How can we help you today?',
  secondaryText: 'Kijan nou ka ede w jodi a?',
  spanishText: '¿Cómo podemos ayudarle hoy?',
};

const QUICK_QUESTIONS = [
  'Hours / Lè nou louvri / Horario',
  'Directions / Adrès / Dirección',
  'Meats & Produce / Pwodwi / Productos',
  'Call Store / Rele / Llamar',
] as const;

function normalizeInput(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function getReplyForMessage(rawText: string): ChatMessage {
  const text = normalizeInput(rawText);
  const id = `reply-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const isHours =
    /\b(hours?|open|close|closing|opening|time|when|today|chak jou|jiska|louvri|femen|horarios?|abiertos?|abren|cierran|cerrado|horas?|hoy|cuando)\b/.test(
      text
    ) ||
    text.includes('le nou louvri') ||
    /\ble\b/.test(text);

  if (isHours) {
    return {
      id,
      sender: 'assistant',
      text: `We are open daily from 8:00 AM until 9:30 PM — stop by anytime!`,
      secondaryText: `Nou louvri chak jou jiska 9:30 PM! Walk-ins are always welcome at ${STORE_INFO.addressLine}.`,
      spanishText: `¡Estamos abiertos todos los días de 8:00 AM a 9:30 PM en ${STORE_INFO.addressLine}!`,
    };
  }

  const isAddress =
    /\b(address|where|direction|directions|location|locate|maps?|find|street|park|parking|bradenton|adres|kote|1719|9th|direcciones?|ubicacion|donde|llegar|mapa|calle|estacionamiento)\b/.test(
      text
    ) || text.includes('ki kote');

  if (isAddress) {
    return {
      id,
      sender: 'assistant',
      text: `Find us at ${STORE_INFO.fullAddress} (just east of US-41 with free parking).`,
      secondaryText: `Adrès nou se ${STORE_INFO.fullAddress}. Klike anba a pou w jwenn direksyon sou Google Maps!`,
      spanishText: `Visítanos en ${STORE_INFO.fullAddress}. ¡Haz clic abajo para abrir Google Maps!`,
      actions: [
        {
          type: 'link',
          label: 'Open Google Maps',
          href: STORE_INFO.directionsHref,
          external: true,
          icon: 'maps',
          tone: 'red',
        },
      ],
    };
  }

  const isPhone =
    /\b(phone|call|number|ring|telephone|telefon|rele|nimewo|contact|telefono|llamar|llama|numero|contacto|hablar)\b/.test(
      text
    );

  if (isPhone) {
    return {
      id,
      sender: 'assistant',
      text: `You can reach Karibe Food Market directly at ${STORE_INFO.phoneDisplay}.`,
      secondaryText: `Rele nou nan ${STORE_INFO.phoneDisplay} pou w pale ak ekip nou an nan lang Anglè, Kreyòl, oswa Panyòl!`,
      spanishText: `Llámanos directamente al ${STORE_INFO.phoneDisplay} — ¡con gusto te atendemos!`,
      actions: [
        {
          type: 'link',
          label: 'Call Now',
          href: STORE_INFO.phoneHref,
          icon: 'phone',
          tone: 'emerald',
        },
      ],
    };
  }

  const isPrices =
    /\b(price|prices|special|specials|deal|deals|cost|cheap|discount|sale|weekly|nouvo|pri|konbyen|precios?|especiales?|ofertas?|descuentos?|barato|cuanto|semana|limones|aguacate)\b/.test(
      text
    ) || text.includes('bon pri');

  if (isPrices) {
    return {
      id,
      sender: 'assistant',
      text: `Nou Gen Pi Bon Pri! Check our Weekly Specials section on the Products page or call ${STORE_INFO.phoneDisplay} for today’s in-store deals.`,
      secondaryText: `Nou toujou gen bon pri pou tout fanmi an — gade espesyal semèn nan oswa rele ${STORE_INFO.phoneDisplay}!`,
      spanishText: `¡Tenemos los mejores precios! Mira los Especiales de la Semana o llámanos al ${STORE_INFO.phoneDisplay}.`,
      actions: [
        {
          type: 'navigate',
          label: 'View Weekly Specials',
          page: 'products',
          icon: 'tag',
          tone: 'dark',
        },
        {
          type: 'link',
          label: `Call ${STORE_INFO.phoneDisplay}`,
          href: STORE_INFO.phoneHref,
          icon: 'phone',
          tone: 'emerald',
        },
      ],
    };
  }

  const isProducts =
    /\b(products?|meats?|vyann|legim|fruits?|fri|plantains?|bannann|rice|diri|beans?|pwa|yams?|yanm|goat|kabrit|oxtail|beef|chicken|poul|pork|griot|griyo|fish|pwason|maggi|goya|coconut|kokoye|drinks?|bwason|malta|couronne|spices?|epis|pwodwi|djon|limes?|sitwon|avocados?|zaboka|stock|carry|sell|food|grocer(y|ies)|cornmeal|mayi|productos?|carnes?|chivo|res|pollo|cerdo|pernil|rabo|pescado|frutas?|verduras?|vegetales|platanos?|tostones|maduros|mangu|sancocho|arroz|frijoles|habichuelas|gandules|name|yuca|malanga|bebidas|jugos|coco|especias|sazon|adobo|sofrito|canela|comida|tienda|tienen|venden|disponible)\b/.test(
      text
    );

  if (isProducts) {
    return {
      id,
      sender: 'assistant',
      text: `Karibe Food Market carries Tout Kalite Vyann (fresh meats), Fri ak Legim (plantains, yams, tropical produce), and Haitian & Latin Caribbean staples (rice, beans, Maggi, Goya Sazón & Adobo, coconut milk, and island drinks).`,
      secondaryText: `Nou gen tout kalite vyann fre, fri ak legim, diri, pwa, epis, ak bwason karayib. Rele nou si w vle verifye yon pwodwi!`,
      spanishText: `Tenemos carnes frescas (chivo, rabo de res, pollo, cerdo), plátanos verdes y maduros, yuca, arroz, habichuelas, Goya Sazón, Maggi y bebidas caribeñas. ¡Llámanos para confirmar disponibilidad!`,
      actions: [
        {
          type: 'link',
          label: 'Call to Check Stock',
          href: STORE_INFO.phoneHref,
          icon: 'phone',
          tone: 'emerald',
        },
        {
          type: 'navigate',
          label: 'Browse Products',
          page: 'products',
          icon: 'bag',
          tone: 'dark',
        },
      ],
    };
  }

  // Fallback for any other question
  return {
    id,
    sender: 'assistant',
    text: `Bonjou & ¡Hola! Thank you for reaching out to Karibe Food Market. Please give us a call or stop by our Bradenton store and our team will be happy to help you!`,
    secondaryText: `Bonjou! Rele nou oswa pase wè nou dirèkteman nan magazen an — n ap kontan ede w!`,
    spanishText: `¡Hola! Llámanos o visítanos directamente en nuestra tienda en Bradenton — ¡con gusto te ayudamos!`,
    includeFallbackLinks: true,
  };
}

export const StoreAssistantWidget: React.FC<StoreAssistantWidgetProps> = ({
  onNavigate,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sender: 'user',
      text: trimmed,
    };
    const replyMsg = getReplyForMessage(trimmed);

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInputValue('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {isOpen ? (
        <section
          aria-label="Karibe Food Market Assistant"
          className="flex max-h-[min(560px,calc(100vh-2rem))] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-[#0F1F16]/15 bg-white shadow-2xl"
        >
          {/* Dark Green Header */}
          <div className="flex items-start justify-between gap-3 border-b border-[#F5C518]/30 bg-[#07170E] px-4 py-3.5 text-white">
            <div className="min-w-0">
              <h2 className="font-display text-base font-extrabold leading-tight text-white">
                {STORE_INFO.name}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#F5C518]">
                {STORE_INFO.taglineCreole}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 text-[#D3E3D8] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Conversation History */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F7F8F6] p-4">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? 'rounded-br-sm bg-[#059669] font-medium text-white shadow-xs'
                        : 'rounded-bl-sm border border-[#0F1F16]/10 bg-white text-[#0F1F16] shadow-xs'
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.secondaryText && (
                      <p className="mt-1.5 border-t border-[#0F1F16]/8 pt-1.5 text-xs leading-relaxed text-[#374B3F]">
                        {msg.secondaryText}
                      </p>
                    )}
                    {msg.spanishText && (
                      <p className="mt-1.5 border-t border-[#0F1F16]/8 pt-1.5 text-xs leading-relaxed text-[#374B3F]">
                        {msg.spanishText}
                      </p>
                    )}

                    {msg.includeFallbackLinks && (
                      <div className="mt-2.5 space-y-1.5 border-t border-[#0F1F16]/10 pt-2.5 text-xs">
                        <a
                          href={STORE_INFO.phoneHref}
                          className="flex items-center gap-2 font-bold text-[#059669] hover:underline tabular-nums"
                        >
                          <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Call {STORE_INFO.phoneDisplay}</span>
                        </a>
                        <a
                          href={STORE_INFO.mapsSearchHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-start gap-2 font-bold text-[#C81E2B] hover:underline"
                        >
                          <MapPin
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{STORE_INFO.fullAddress}</span>
                        </a>
                      </div>
                    )}

                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {msg.actions.map((action) => {
                          const toneClass =
                            action.tone === 'red'
                              ? 'bg-[#C81E2B] text-white hover:bg-[#DC2626]'
                              : action.tone === 'emerald'
                                ? 'bg-[#059669] text-white hover:bg-[#047857]'
                                : 'bg-[#07170E] text-[#F5C518] hover:bg-[#113320]';

                          if (action.type === 'link') {
                            return (
                              <a
                                key={action.label}
                                href={action.href}
                                target={action.external ? '_blank' : undefined}
                                rel={
                                  action.external
                                    ? 'noopener noreferrer'
                                    : undefined
                                }
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${toneClass}`}
                              >
                                {action.icon === 'maps' ? (
                                  <Navigation
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Phone
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                )}
                                {action.label}
                              </a>
                            );
                          }

                          return (
                            <button
                              key={action.label}
                              type="button"
                              onClick={() => onNavigate(action.page)}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${toneClass}`}
                            >
                              {action.icon === 'tag' ? (
                                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <ShoppingBag
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              )}
                              {action.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* 4 Quick-Tap Question Pills */}
          <div className="border-t border-[#0F1F16]/10 bg-white px-3.5 pt-2.5 pb-2">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-full border border-[#059669]/30 bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#065F46] hover:bg-[#D1FAE5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Text Input Box */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#0F1F16]/10 bg-white px-3.5 py-2.5"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask in English, Kreyòl, or Español..."
              aria-label="Ask a question in English, Haitian Creole, or Spanish"
              className="min-w-0 flex-1 rounded-lg border border-[#0F1F16]/20 bg-[#F7F8F6] px-3 py-2 text-sm text-[#0F1F16] placeholder:text-[#5B7063] focus:border-[#059669] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#059669] text-white hover:bg-[#047857] transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Karibe Food Market bilingual assistant"
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#F5C518] bg-[#059669] px-4 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MessageCircle className="h-4 w-4 text-[#F5C518]" aria-hidden="true" />
          <span>Ask Karibe / Poze Kesyon / Pregunta</span>
        </button>
      )}
    </div>
  );
};
