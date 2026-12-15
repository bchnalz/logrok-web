import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react"

/** Children of a loaded page arrive in reading order; capped so the last one lands within ~400 ms. */
export function Stagger({ children, className, ...rest }: HTMLMotionProps<"div">) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.02 } } }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function Item({ children, className, ...rest }: HTMLMotionProps<"div">) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      variants={{
        hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 10, filter: "blur(3px)" },
        show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
