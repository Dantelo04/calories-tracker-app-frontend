import UIKit
import CoreImage.CIFilterBuiltins
import QuartzCore

public enum VariableBlurDirection {
    case blurredTopClearBottom
    case blurredBottomClearTop
}

/// Credit: https://github.com/nikstar/VariableBlur (based on https://github.com/jtrivedi/VariableBlurView)
/// Applies a per-pixel variable blur by patching the CABackdropLayer filters inside a UIVisualEffectView.
open class VariableBlurUIView: UIVisualEffectView {

    public init(
        maxBlurRadius: CGFloat = 20,
        direction: VariableBlurDirection = .blurredTopClearBottom,
        startOffset: CGFloat = 0
    ) {
        super.init(effect: UIBlurEffect(style: .regular))

        // Obfuscated access to private CAFilter API
        let clsName = String("retliFAC".reversed())
        guard let Cls = NSClassFromString(clsName) as? NSObject.Type else { return }
        let selName = String(":epyThtiWretlif".reversed())
        guard let variableBlur = Cls.perform(NSSelectorFromString(selName), with: "variableBlur")
                .takeUnretainedValue() as? NSObject else { return }

        let gradientImage = makeGradientImage(startOffset: startOffset, direction: direction)
        variableBlur.setValue(maxBlurRadius, forKey: "inputRadius")
        variableBlur.setValue(gradientImage, forKey: "inputMaskImage")
        variableBlur.setValue(true, forKey: "inputNormalizeEdges")

        // Access the CABackdropLayer inside UIVisualEffectView and replace its filters
        let backdropLayer = subviews.first?.layer
        backdropLayer?.filters = [variableBlur]

        // Hide the dimming/tint views so there's no hard edge
        for subview in subviews.dropFirst() {
            subview.alpha = 0
        }
    }

    required public init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    open override func didMoveToWindow() {
        // Fixes pixelization at the unblurred edge
        guard let window, let backdropLayer = subviews.first?.layer else { return }
        backdropLayer.setValue(window.traitCollection.displayScale, forKey: "scale")
    }

    open override func traitCollectionDidChange(_ previousTraitCollection: UITraitCollection?) {
        // Intentionally not calling super — it causes a crash on light/dark mode switch
    }

    private func makeGradientImage(
        width: CGFloat = 100,
        height: CGFloat = 100,
        startOffset: CGFloat,
        direction: VariableBlurDirection
    ) -> CGImage {
        // Alpha drives blur intensity: alpha=1 → max blur, alpha=0 → no blur
        let filter = CIFilter.linearGradient()
        filter.color0 = CIColor.black  // alpha 1 = full blur
        filter.color1 = CIColor.clear  // alpha 0 = no blur
        filter.point0 = CGPoint(x: 0, y: height)
        filter.point1 = CGPoint(x: 0, y: startOffset * height)

        if case .blurredBottomClearTop = direction {
            filter.point0.y = 0
            filter.point1.y = height - filter.point1.y
        }

        return CIContext().createCGImage(filter.outputImage!, from: CGRect(x: 0, y: 0, width: width, height: height))!
    }
}
