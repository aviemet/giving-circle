class ApplicationPolicy
  attr_reader :user, :record

  class Scope
    def initialize(user, scope)
      @user = user
      @scope = scope
    end

    def resolve
      raise NotImplementedError, "You must define #resolve in #{self.class}"
    end

    private

    attr_reader :user, :scope
  end

  def initialize(user, record)
    @user = user
    @record = record
  end

  def index?
    circle_admin?
  end

  def show?
    circle_admin?
  end

  def create?
    circle_admin?
  end

  def new?
    create?
  end

  def update?
    circle_admin?
  end

  def edit?
    update?
  end

  def destroy?
    circle_admin?
  end

  private

  def super_admin?
    user.present? && user.has_role?(:super_admin)
  end

  # Super admins, and admins of the circle that owns the record.
  def circle_admin?
    return true if super_admin?

    user.present? && circle.present? && user.has_role?(:admin, circle)
  end

  # The circle that owns the record. Records without one are left to super admins.
  def circle
    record.circle if record.respond_to?(:circle)
  end
end
