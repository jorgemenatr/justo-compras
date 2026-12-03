import type * as React from 'react';
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'secondary' | 'studio'; size?: 'md' | 'sm' }
export declare function Button(props: ButtonProps): React.ReactElement;
export interface BadgeProps { tone?: 'red' | 'blue' | 'pink' | 'olive'; className?: string; children?: React.ReactNode }
export declare function Badge(props: BadgeProps): React.ReactElement;
export interface StampProps { top?: string; tone?: 'red' | 'blue'; size?: 'md' | 'lg'; className?: string; children?: React.ReactNode }
export declare function Stamp(props: StampProps): React.ReactElement;
export interface MenuItemProps { name: string; price: string; description?: string; badge?: React.ReactNode; className?: string }
export declare function MenuItem(props: MenuItemProps): React.ReactElement;
export interface InfoBlockProps { name?: string; tagline?: string; lines?: string[]; year?: string; className?: string }
export declare function InfoBlock(props: InfoBlockProps): React.ReactElement;
declare global { interface Window { Justos: { Button: typeof Button; Badge: typeof Badge; Stamp: typeof Stamp; MenuItem: typeof MenuItem; InfoBlock: typeof InfoBlock } } }
