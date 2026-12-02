/**
 * ============================================================================
 *  ProfileMenu — нижнее меню профиля
 * ============================================================================
 *  Открывается по иконке профиля в нижней навигации. Пункты:
 *    - «Мои достижения» — экран достижений без прямой ссылки;
 *    - «Выйти из аккаунта» — подтверждение выхода (экран 4).
 *
 *  Меню — обычный оверлей внутри «телефона»: затемнение + карточка снизу.
 *  Закрывается по пункту, по клику на затемнение и по Escape (Escape ловит
 *  app.ts, чтобы не дублировать обработчик).
 * ============================================================================
 */

import { need } from "../shared/dom";
import { prefersReducedMotion } from "../shared/motion";

export interface ProfileMenuHandlers {
  /** Переход в «Мои достижения». */
  onAchievements: () => void;
  /** Подтверждение выхода; origin — точка на экране, откуда раскроется шторка. */
  onLogout: (origin: { x: number; y: number }) => void;
}

export class ProfileMenu {
  private readonly root: HTMLElement;
  private readonly items: HTMLButtonElement[];
  private opened = false;
  private lastFocused: HTMLElement | null = null;

  constructor(private readonly handlers: ProfileMenuHandlers) {
    this.root = need("#profile-menu");
    this.items = Array.from(this.root.querySelectorAll<HTMLButtonElement>("[data-menu-action]"));

    this.root
      .querySelector("[data-menu-close]")
      ?.addEventListener("click", () => this.close());

    for (const item of this.items) {
      item.addEventListener("click", () => this.choose(item));
    }
  }

  get isOpen(): boolean {
    return this.opened;
  }

  open(): void {
    if (this.opened) return;

    this.opened = true;
    this.lastFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    this.root.classList.add("is-open");
    this.root.setAttribute("aria-hidden", "false");

    // Фокус — на первый пункт, чтобы меню работало с клавиатуры.
    window.setTimeout(() => {
      if (this.opened) this.items[0]?.focus({ preventScroll: true });
    }, prefersReducedMotion() ? 0 : 60);
  }

  close(): void {
    if (!this.opened) return;

    this.opened = false;
    this.root.classList.remove("is-open");
    this.root.setAttribute("aria-hidden", "true");

    this.lastFocused?.focus({ preventScroll: true });
    this.lastFocused = null;
  }

  private choose(item: HTMLButtonElement): void {
    const action = item.dataset.menuAction;

    if (action === "achievements") {
      this.close();
      this.handlers.onAchievements();
      return;
    }

    if (action === "logout") {
      // Точку запоминаем до закрытия: шторка выхода раскроется из этого пункта.
      const box = item.getBoundingClientRect();
      const origin = {
        x: box.left + box.width / 2,
        y: box.top + box.height / 2,
      };

      // close() вернёт фокус на иконку профиля — её и запомнит экран выхода.
      this.close();
      this.handlers.onLogout(origin);
    }
  }
}
