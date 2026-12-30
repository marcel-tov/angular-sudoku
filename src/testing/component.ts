import {type Type} from '@angular/core';
import {type ComponentFixture, TestBed} from '@angular/core/testing';

/** Creates a component, sets its inputs and renders it. */
export function render<T>(component: Type<T>, inputs: Record<string, unknown> = {}): ComponentFixture<T> {
    const fixture: ComponentFixture<T> = TestBed.createComponent(component);
    setInputs(fixture, inputs);

    return fixture;
}

export function setInputs(fixture: ComponentFixture<unknown>, inputs: Record<string, unknown>): void {
    Object.entries(inputs).forEach(([name, value]: [string, unknown]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
}

/** Returns the first element matching the selector and fails if there is none. */
export function find<E extends HTMLElement = HTMLElement>(fixture: ComponentFixture<unknown>, selector: string): E {
    const element: E | null = query<E>(fixture, selector);
    if (!element) {
        throw new Error(`No element matches "${selector}"`);
    }

    return element;
}

export function query<E extends HTMLElement = HTMLElement>(fixture: ComponentFixture<unknown>, selector: string): E | null {
    return (fixture.nativeElement as HTMLElement).querySelector<E>(selector);
}

export function textOf(fixture: ComponentFixture<unknown>, selector: string): string {
    return find(fixture, selector).textContent.trim();
}

/** Clicks the button with exactly the given name (aria-label or text) and updates the view. */
export function clickButton(fixture: ComponentFixture<unknown>, name: string): void {
    const button: HTMLButtonElement | undefined = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'))
        .find((element: HTMLButtonElement) => (element.getAttribute('aria-label') ?? element.textContent.trim()) === name);
    if (!button) {
        throw new Error(`No button with the name "${name}"`);
    }

    button.click();
    fixture.detectChanges();
}
