import React from 'react';
import { Image } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import { AppLogo } from '../src/presentation/components/common/AppLogo';
import { Colors } from '../src/theme/Colors';

describe('AppLogo & Theme Palette', () => {
  it('renders the exact raster PNG asset with resizeMode contain and rounded-2xl blending alongside FreeSplit wordmark', async () => {
    let renderer: ReactTestRenderer.ReactTestRenderer | undefined;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<AppLogo size={48} elevated />);
    });

    expect(renderer).toBeDefined();
    const root = renderer!.root;
    const image = root.findByType(Image);
    expect(image.props.resizeMode).toBe('contain');
    expect(image.props.source).toBe(
      require('../src/assets/icons/freesplit-icon.png'),
    );

    const flatStyle = Object.assign({}, ...(Array.isArray(image.props.style) ? image.props.style : [image.props.style]));
    expect(flatStyle.borderRadius).toBe(16);

    const treeText = JSON.stringify(renderer!.toJSON());
    expect(treeText).toContain('Free');
    expect(treeText).toContain('Split');
    expect(treeText).not.toContain('Svg');
  });

  it('syncs dark-mode palette tokens with the icon hex values', () => {
    expect(Colors.bg).toBe('#02060B');
    expect(Colors.background).toBe('#02060B');
    expect(Colors.card).toBe('#07111C');
    expect(Colors.cardElevated).toBe('#07111C');
    expect(Colors.elevatedCard).toBe('#07111C');
    expect(Colors.cyan).toBe('#00D9FF');
    expect(Colors.highlight).toBe('#00D9FF');
    expect(Colors.green).toBe('#00F5A0');
    expect(Colors.positive).toBe('#00F5A0');
    expect(Colors.settled).toBe('#00F5A0');
    expect(Colors.purple).toBe('#7C3CFF');
    expect(Colors.accentSecondary).toBe('#7C3CFF');
  });
});
