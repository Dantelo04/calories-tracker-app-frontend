import ExpoModulesCore

class VariableBlurExpoView: ExpoView {

    private var maxBlurRadius: CGFloat = 20
    private var direction: VariableBlurDirection = .blurredTopClearBottom
    private var startOffset: CGFloat = 0

    private var blurView: VariableBlurUIView?

    required init(appContext: AppContext? = nil) {
        super.init(appContext: appContext)
        isUserInteractionEnabled = false
        rebuild()
    }

    private func rebuild() {
        blurView?.removeFromSuperview()
        let v = VariableBlurUIView(maxBlurRadius: maxBlurRadius, direction: direction, startOffset: startOffset)
        v.translatesAutoresizingMaskIntoConstraints = false
        addSubview(v)
        NSLayoutConstraint.activate([
            v.topAnchor.constraint(equalTo: topAnchor),
            v.leadingAnchor.constraint(equalTo: leadingAnchor),
            v.trailingAnchor.constraint(equalTo: trailingAnchor),
            v.bottomAnchor.constraint(equalTo: bottomAnchor),
        ])
        blurView = v
    }

    func setMaxBlurRadius(_ radius: CGFloat) {
        maxBlurRadius = radius
        rebuild()
    }

    func setDirection(_ dir: String) {
        direction = dir == "blurredBottomClearTop" ? .blurredBottomClearTop : .blurredTopClearBottom
        rebuild()
    }

    func setStartOffset(_ offset: CGFloat) {
        startOffset = offset
        rebuild()
    }
}
